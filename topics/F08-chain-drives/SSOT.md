# F08 — Chain drives

Revision 0.8 | 29 December 2026 (runtime wave 3: the specified drawings and screen parts that were not built) | Status: **draft (Phase B drafted on the owner's instruction of 24 December 2026: the learner manuscript `draft/content.md` and the fixture data `draft/fixtures.json` of `docs/PARALLEL_AUTHORING.md`; not reviewed, not approved)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream drafts read: `topics/G01-gear-terminology-ratio/SSOT.md` revision 0.2-draft, now on this branch (the file is unchanged from the copy read for revision 0.2 at `fff0290`), and `topics/F05-belt-geometry-speed-ratio/SSOT.md` revision 0.3 on branch `claude/phase-b-friction`, read at commit `abe009b` without checking it out (the copy on this branch is still revision 0.2); both draft, neither approved | Reviewer: pending

Sole topic SSOT for F08. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FB, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f08_reference.py` (output cited as **f08:L*n***, line *n* of `reference/f08_reference_output.txt`). `reference/f08_extra.py` prints what that output does not hold (the intermediate values of the written solutions, the slips, the tie rules and the fixture values a second time; output cited as **f08x:L*n***, line *n* of `reference/f08_extra_output.txt`). None shares code with the application, and the topic-local scripts share no code with each other, with the chapter script or with any other topic's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

**Revision 0.5 (24 December 2026, draft model).** The owner's instruction of 24 December 2026 to start the runtime implementation of these topics is read as approval for draft-labelled, preview-only builds. `model.ts` and `tests/model.test.ts` now exist as unreviewed drafts. This revision states what 2.6 left open or said two ways (5.5-F41 to F44). No equation, input domain, tolerance, fixture value or answer changed. It approves nothing and every gate stays BLOCKED.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F08 Chain drives; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here |
| Prerequisites | **G01** (as in the starter and `TOPICS.md`): a learning prerequisite only (FD-7). F08 takes from G01 the idea of a speed ratio between two shafts written as ω₂/ω₁ with a sign for the sense of rotation, and the driven speed as that ratio times the driver speed (2.7). It imports no G01 model and builds its own pitch circle from the chain pitch. **F05** is proposed as a candidate, optional, display-only edge (2.7, findings 5.5-F2 and F24): the exact length of a thin open belt on two circles, the centre distance for a given length of it, and its tangent points, used only for one comparison in More and for drawing the chain's straight runs in A003. No API is frozen |
| Required prior skills (not edges) | rev/min to rad/s (ω = 2π n / 60); speed of a point on a turning body = ω × radius; sine and cosine of an angle in degrees and radians; the part of a velocity along a given direction (velocity × cos of the angle between them); rounding up to a whole number |
| Model ownership | F08 owns model `f08-chain-drive` (2.7): the pitch circle of a sprocket from the chain pitch and the number of teeth, the mean speed ratio of a chain drive from its tooth counts, the polygonal (chordal) action on the driving sprocket (the chain speed at each angle, its greatest, least and mean values, the ripple, the rise and fall of the strand and the rate of the ripple), the least tooth count for a ripple below a stated figure, and the chain length in whole links by the short formula with the centre distance that suits it. Candidate consumers: none proposed |
| Duration | 45 minutes estimated `[New]`, to be replaced by a measured figure (root L1 asks the Introduction for an estimated effort; the chapter plan gives none; 5.5-F21) |
| Difficulty | introductory to intermediate (P001, P003, P004, P005 introductory; P002, P006 intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`): extension, enrichment; provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c6` (F08-C1 to F08-C6); Experiment activities F08-A001 to F08-A003; worked and practice problems F08-P001 to F08-P006; assessment items F08-P101 to F08-P108; figures F08-FIG1 to F08-FIG9; fixtures F08-F0 to F08-F33 |

### 1.2 Objectives

The three objectives are the plan's (6.8 heading 2), worded for the learner; the manifest carries the same titles, which the Overview lists. LO2 and LO3 are worded so that they do not answer the Overview's question or its opening guess (5.5-F54).

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the pitch-circle diameter of a sprocket from the chain pitch and the number of teeth, and the speed ratio of a chain drive and the driven speed from the tooth numbers, with the sense of rotation | C1, C2 | A003 | P001 (worked); P003, P004 (practice) | P101, P102 | F0, F1, F9, F10, F13, F14, F21, F23 to F25 |
| LO2 | Explain how the pin that carries a chain moves it as the sprocket turns, and calculate the speed of the chain and the movement of its straight part | C3, C4, C5 | A001, A002 | P001 (worked); P003, P004 (practice) | P103, P104, P107 | F1 to F4, F9, F10, F15, F18, F22, F30 |
| LO3 | Choose the number of teeth on a sprocket to meet a stated requirement; estimate a chain's length in whole links and the centre distance that suits it | C4, C6 | A002, A003 | P002, P005 (worked); P003, P006 (practice) | P105, P106, P108 | F4 to F8, F9, F11, F12, F16, F17, F19, F20, F26 to F29 |

Excluded content, and why (all pending FF-1, FF-8; working decision WD-1): the **driven sprocket's own speed ripple**, which depends on the length of the span and on how the two sprockets are phased (the starter's "actual engagement/phase assumptions"; plan 6.8 heading 5): only the driven sprocket's **mean** speed is given, and it is exact; the true path of a strand that tilts as both ends rise and fall (the strand is kept parallel to itself, FE2 idealised); chain types (roller, bush, silent), chain numbers, roller and tooth form, the tip and root circles of a sprocket, loads, chain pull, power ratings, lubrication, wear, noise and life (FF-8, FE3); slack, sag and tensioners; drives with more than two sprockets; crossed chains (a chain cannot be crossed `[Memory]`). The brief of 22 December 2026 names these topic points and no other device, so nothing else is set aside.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The chain of a bicycle or a motorcycle; a conveyor drive in a factory (plan 6.8 heading 3) `[New]` |
| Driving question | "A chain cannot slip, so is the speed it delivers perfectly steady? Why do sprockets with few teeth run rough?" (plan 6.8 heading 3, which says "small sprockets", reworded so that it does not build in the idea that size does it, 5.5-F36; answered in A001 and A002) |
| Teaching values | One Overview sentence (plan FE3, FL4 read for this topic): "The chains and speeds in this topic are round numbers chosen for teaching. Nothing here says how much a real chain can carry, how long it lasts or how loud it runs." (FF-5) |
| Weak-learner scaffolds | One drive met throughout (the plan's preset, 17 teeth driving 38); the sprocket drawn first as a polygon of pins with its pitch circle through them, before any formula (plan principle 1); one pin highlighted as "the pin that carries the chain"; the three steps "where is the carrying pin, which way is it moving, how much of that motion goes along the chain" before any size; plain word first, term second (Chapter 1 X10 as working decision FD-2): "the circle through the pin centres" (pitch circle), "the corner-to-corner jerk" (polygonal or chordal action), "the ripple in the chain's speed" (speed variation), "the straight part of the chain" (strand); the speed always drawn against a fixed scale; one sentence after each action; hint ladders of two rungs |
| Transfer goal | A chain gives up friction and grips with teeth (plan principle 3, after F05 and F06): its mean ratio is fixed by counting, unlike a belt's, but it pays for that with a ripple that a belt does not have; the same corner effect appears wherever a chain of rigid pieces runs round a wheel, as in the track of a tracked vehicle or the step chain of an escalator `[Memory]`; the gear pair of G01 has no ripple of this kind because its two pitch circles roll on each other at a steady ratio |

Likely misconceptions (plan 6.8 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | No slip means perfectly steady speed | C3, A001, P001, P104 feedback |
| M-b | The speed ratio is the ratio of pitch-circle diameters | C2, A003, P001, P101, P102 feedback |
| M-c | The pitch is measured along the arc (as G01's circular pitch is) | C1, P001, FIG2 |
| M-d | A chain may have any length | C5, C6, A003, P002, P106, P108 feedback |
| M-e | A sprocket's size alone, not its tooth number, sets how smoothly it runs | C4, A002, P006, P105 feedback |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f08_reference.py` (FF-4). The starter's hand-check (pitch 0.0127 m, 20 teeth: pitch radius "≈ .040593 m"; 20 driving 40: ratio 0.5) is kept as fixture F08-F0 with the value recomputed. **The pitch radius is 0.0405920779565229 m; to six decimals 0.040592 m, not the starter's 0.040593** (the starter's sixth decimal is one too high: R lies 4.2 × 10⁻⁷ m below 0.0405925, so it rounds down; f08:L6, L7; ch:L259; plan O-01, FD-11). The ratio 0.5 is correct (f08:L8).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f08-chain-drive`, version 0.1.0 (draft), owner F08. Candidate dependencies: none in code; G01 is a learning prerequisite (FD-7); F05 a candidate display-only edge (2.7); no function is frozen. Kind `swept` (master S2): `solve` computes the drive once; `query(χ)` gives the chain's displacement, speed and the carrying pin at the driver's turned angle χ |
| Geometry | Convention `F-xy-ccw-v1` (FS1): x to the right, y up; angles and angular speeds counter-clockwise positive. The driving sprocket (driver) has its centre at the origin, the driven sprocket at (C, 0). The chain's **pitch p** is the straight distance between the centres of two neighbouring pins (a chord, never an arc; M-c). A sprocket of z teeth holds z pins at the corners of a regular polygon with sides p; the **pitch circle** is the circle through those pin centres, radius R. The **tight strand** is the straight part of the chain running onto the driver: with the driver counter-clockwise it is the top strand (the drawing of the presets); with the driver clockwise every position is mirrored in the line of centres (y → −y) and it is the bottom strand. **Carrying pin:** the pin on the driver that the tight strand leaves from; its angle ψ from the radius at right angles to the tight strand (the radius to the top for a counter-clockwise driver, to the bottom for a clockwise one), in the direction of motion, runs from −π/z to +π/z (at a handover the pin that takes over carries the strand, so ψ = −π/z). **Driver angle χ:** the angle the driver has turned since a pin took over the strand (χ = 0 at a handover), in radians. Figures F08-FIG1 to F08-FIG9 |
| Assumptions | `Idealised` (FE2): rigid links and sprockets; every pin on the driver sits exactly on its corner of the polygon; the tight strand stays straight and **parallel to the line of centres** while its end rises and falls (the driven end is far away); the driver turns at steady speed; no slack, stretch, wear or backlash; the drive has two sprockets and the chain wraps both on the outside. The chain length uses the usual short formula, an approximation (FE2), compared with a belt laid on the two pitch circles (2.4). Every number is a property of that model with teaching values (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. The pitch circle, the mean speed ratio and the chain speeds are exact for the model; the short length formula and the centre distance from it are approximate, labelled |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form only (FM2). `solve` evaluates once in a fixed order (2.6); `query(χ)` evaluates the displacement and speed of 2.4 at one angle. The least tooth count is a closed form (2.4), not a search. No integration, iteration or search runs in the application. The reference script's routes (polygon closure, stepped walk, bisection, search) exist only to check the closed forms (5.2) |
| Boundary | 2.6: too few teeth (below the model's limit of 7); sprockets overlapping; a whole number of links that cannot go round both sprockets; an odd number of links; driver at rest; invalid inputs with their own sentences. No singular or event state |
| Sampling | 2.8: query coordinate χ in radians, [0, 2π] (one turn of the driver), endpoints included; Play animates χ |
| Verification | Independent references `ch05_reference.py` and `reference/f08_reference.py` (routes A closed forms; B the pitch radius from a closure walk of z chords and from the law of cosines, a stepped walk of the chain round the sprocket with the strand carried by the highest pin, the speed ratio from the chain each sprocket takes per turn, bisection for the centre distance, a search on the walked ripple for the least tooth count, the short formula recomputed from the short belt formula, and the belt on the pitch circles from its tangent points). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive unless stated | Default (Experiment preset) |
|---|---|---|---|---|---|
| `pitchM` | p | chain pitch: straight distance between neighbouring pin centres | m (mm) | 0.005 ≤ p ≤ 0.1 `[New]` | 0.015875 (15.875 mm) |
| `driverTeeth` | z₁ | teeth on the driving sprocket | — | a whole number from 1 to 150 `[New]`; from 1 to 6: the named state `too-few-teeth` (2.6) | 17 |
| `drivenTeeth` | z₂ | teeth on the driven sprocket | — | as z₁ | 38 |
| `driverSpeedRadS` | ω₁ | driver speed, signed: counter-clockwise positive | rad/s (rev/min, with the sense in words) | −400 ≤ ω₁ ≤ 400 `[New]` (about 3820 rev/min); 0 is a driver at rest | 31.4159265358979 (300 rev/min, counter-clockwise) `[New]` |
| `lengthMode` | — | `none`; `given-centres` (C wanted: the model finds the pitches, the whole links and the centres that suit them); `given-links` (K links given: the model finds the centres) | — | the three values | `none` (A001, A002); `given-centres` (A003) |
| `centreDistanceM` | C | the centre distance wanted; present in `given-centres` only | m (mm) | 0.02 ≤ C ≤ 10 `[New]` | 0.500 (A003) |
| `links` | K | number of links (pitches) in the chain; present in `given-links` only | — | a whole number from 4 to 4000 `[New]` | absent |
| `rippleTargetShare` | r | optional: the ripple, as a share of the greatest chain speed, that the driver must stay below; asks for the least driver tooth count | — (percent) | 0.00022 ≤ r ≤ 0.099 `[New]` (so that the answer lies from 8 to 150 teeth, f08:L55, L40) | absent |

**Cross-field constraints:** `given-centres`: C must exceed R₁ + R₂ (`f08.sprockets-overlap`, infeasible); `given-links`: K must exceed the pitches needed with the pitch circles touching (`f08.chain-too-short`, infeasible); keys belonging to another mode are unknown keys (`f08.not-valid`). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the model's lowest tooth count 7 (WD-2); one band 1 × 10⁻⁹ used at every whole-number step (the handover of 2.4, the least tooth count (5) and the rounding up to whole links, 2.6); the relative band 1 × 10⁻¹² of the touching test (2.6); the number of strand pins returned by a query, 8 (2.5); the query interval [0, 2π] (2.8).

### 2.3 Inputs of the Experiment presets

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | the driver angle χ, by Play or by Step (one tenth of a tooth) | p 15.875 mm, z₁ 17, z₂ 38, 300 rev/min counter-clockwise, `none` |
| A002 | z₁ from the choices 9, 17, 25; χ by Play | p 15.875 mm, z₂ 38, 300 rev/min counter-clockwise, `none` |
| A003 | the sprocket tapped (to count its teeth); C from the choices 400, 500, 600 mm | p 15.875 mm, z₁ 17, z₂ 38, 300 rev/min counter-clockwise, `given-centres`; no Play (WD-5) |

### 2.4 Derivation `[Memory]` (signed, SI)

**The pitch circle.** The pins of the links that sit on a sprocket lie at the corners of a regular polygon of z sides, each side one pitch p long (a straight chord). Each side subtends 2π/z at the centre, so half a side is R sin(π/z):

  R = p / (2 sin(π/z)), d = 2R = p / sin(π/z).  (1)

The polygon's perimeter is z p, a little less than the circle's 2πR, so R is always a little larger than z p / (2π): 0.57 % larger at 17 teeth, 0.007 % at 150 (f08:L57 to L60). The pitch is not measured along the arc (M-c).

**The mean speed ratio** (the idea of a signed ratio taken from G01, the derivation F08's own). Each tooth that passes the strand takes one pitch of chain. In one turn the driver takes z₁ pitches; the chain hands the same pitches to the driven sprocket, which takes z₂ pitches per turn. So, averaged over any whole number of teeth, the driven sprocket turns z₁/z₂ of a turn for each turn of the driver. The chain wraps both sprockets on the outside, so they turn the same way; written as G01 writes a ratio, in full and with its sign:

  ω₂/ω₁ = +z₁/z₂ (mean, exact), ω₂ = (z₁/z₂) ω₁.  (2)

The pitch diameters are **not** in the same ratio: d₂/d₁ = sin(π/z₁)/sin(π/z₂), 2.225 for 17 and 38 teeth against 2.235 for the teeth (f08:L16; plan O-10; M-b). In G01 the ratio of teeth and the ratio of pitch radii agree, because there r = m z / 2; on a sprocket R is not in proportion to z, so the ratio must come from counting teeth.

**Polygonal action on the driver.** The carrying pin moves on the pitch circle at speed |ω₁| R, at right angles to its radius. At angle ψ from the radius at right angles to the strand (from the top, for a counter-clockwise driver), that velocity makes the angle ψ with the strand, which is kept parallel to the line of centres. Only the part along the strand moves the chain:

  v(ψ) = |ω₁| R₁ cos ψ, −π/z₁ ≤ ψ ≤ +π/z₁.  (3)

When ψ reaches +π/z₁ the next pin, one pitch further along the strand and at the same height, meets the pitch circle at ψ = −π/z₁ and takes over, so the strand is continuous and the cycle repeats once per tooth. Hence:

- greatest chain speed v_max = |ω₁| R₁, when the carrying pin is on that radius, at the top for a counter-clockwise driver (ψ = 0);
- least chain speed v_min = |ω₁| R₁ cos(π/z₁), at each handover;
- **mean chain speed** v_mean = z₁ p |ω₁|/(2π) = z₁ p |n₁|/60, with n₁ the driver speed in rev/min (FL1): one pitch per tooth, z₁ teeth per turn (it equals the time average of (3) over one tooth, f08:L179). It also equals z₂ p |n₂|/60. Note: G01's "pitch-line speed" ω r would be the **greatest** chain speed here, not the mean; the mean is smaller by the factor (z/π) sin(π/z), 0.9943 at 17 teeth (f08:L17);
- **ripple** (v_max − v_min)/v_max = 1 − cos(π/z₁) ≈ π²/(2 z₁²): it depends on the tooth count only, not on the pitch, the size or the speed (M-e); doubling the teeth cuts it to about a quarter (f08:L40 to L56);
- the carrying pin's height above the centre is R₁ cos ψ, so the **strand rises and falls** by R₁ (1 − cos(π/z₁));
- the speed ripples z₁ times per turn of the driver: **z₁ |n₁|/60 times a second** (the ripple rate); one tooth takes 2π/(z₁ |ω₁|) seconds.

**The strand's displacement** at driver angle χ (the query): with k = ⌊χ z₁ / 2π + 10⁻⁹⌋ whole teeth turned and ψ = χ − 2πk/z₁ − π/z₁ (the band settles the tie at a handover: without it, rounding in χ puts a whole number of teeth on the old pin in 535 of the 11 448 cases tried, and the strand pins drawn would be one pitch out; f08x:L96, L97; 5.5-F26),

  s(χ) = k p + R₁ (sin ψ + sin(π/z₁)).  (4)

It grows by exactly one pitch per tooth (f08:L19 to L24). Its rate of change is (3).

**Least tooth count for a ripple below a figure r.** 1 − cos(π/z) < r when π/z < arccos(1 − r), so

  z_least = the smallest whole number greater than π / arccos(1 − r), computed as ⌊π / arccos(1 − r) + 10⁻⁹⌋ + 1.  (5)

For r = 1 %, π / arccos(0.99) = 22.2, so 23 teeth (ch:L240 to L242).

**Chain length in pitches (approximate, FE2).** Treat the chain as a thin belt laid on the two pitch circles, and use the short open-belt formula 2C + π(R₁ + R₂) + (R₂ − R₁)²/C with R ≈ z p/(2π); divided by p, this gives the usual short formula (f08:L64, the two agree to 1.8 × 10⁻¹⁶):

  K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² p/C.  (6)

A chain has a whole number of links, and normally an even number, so that inner and outer links alternate; an odd number needs one cranked (offset) link `[Memory]`. So K is rounded **up** to the next even whole number and the centres are moved apart to suit. Solving (6) for C with K now that whole number of links, A = (z₁ + z₂)/2 and B = ((z₂ − z₁)/(2π))²:

  C = (p/4) [ (K − A) + √((K − A)² − 8B) ],  (7)

the larger root (the smaller root has the sprockets overlapping). K(C) rises with C wherever the sprockets do not overlap, so a chain of K links fits only if K is more than the pitches needed with the pitch circles touching, K(R₁ + R₂) (the state `chain-too-short`). The model knows only the pitch circles; real teeth stand out beyond them, so a real drive needs more room than this test allows (idealised, 2.6).

**The belt on the pitch circles (comparison only, owned by F05).** The exact length of a thin belt on the two pitch circles, π(R₁ + R₂) + 2γ(R₂ − R₁) + 2C cos γ with sin γ = (R₂ − R₁)/C, gives 90.92 pitches against the short formula's 90.85 for the preset, and 508.7 mm against 509.2 mm for 92 links (f08:L64, L65; ch:L236, L237). Neither is the exact length of a chain on two polygons, which depends on how the sprockets are phased; the difference is a comparison of two models, not an error (plan 12; finding 5.5-F13). F08 does not own this relation (2.7).

**Exact, approximate and idealised** (FE1, FE2): (1), (2) mean, (3), (4) and (5) are exact for rigid links on a polygon, and the model itself is idealised (strand parallel to itself, driven ripple left out); (6) and (7) are approximate, with the difference from the belt on the pitch circles stated.

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 where it has a rule (sizes in mm to one decimal, two in tables where a comparison needs it; shaft speeds in rev/min to one decimal; chain speed in m/s to three decimals; ratios to three decimals; a speed ripple in percent to two decimals) and WD-6 where it has none (pitches to two decimals; a rise and fall below 10 mm to 0.01 mm; a ripple rate to 0.1 per second; a chain length that is a whole number of pitches to 0.1 mm, which is exact; finding 5.5-F3, F4).

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `pitchRadiusM` R₁, R₂; `pitchDiameterM` d₁, d₂ (each a pair, driver then driven) | (1) | m (mm) | valid unless `too-few-teeth` |
| `speedRatio` ω₂/ω₁ | +z₁/z₂ (2) | — | as R |
| `toothRatio` | z₂/z₁, "17 to 38" in words | — | as R |
| `pitchDiameterRatio` | d₂/d₁ | — | as R; shown in More beside `toothRatio` |
| `drivenSpeedRadS` ω₂ | (z₁/z₂) ω₁, the same sense | rad/s (rev/min, with the sense in words) | as R |
| `chainSpeedMaxMPerS`, `chainSpeedMinMPerS`, `chainSpeedMeanMPerS` | |ω₁| R₁; |ω₁| R₁ cos(π/z₁); z₁ p |ω₁|/(2π) | m/s | as R; all 0 at rest |
| `rippleShare` | 1 − cos(π/z₁) | — (percent) | as R; a property of the sprocket, the same at rest |
| `strandRiseM` | R₁ (1 − cos(π/z₁)) | m (mm) | as R |
| `rippleRateHz` | z₁ |ω₁| / (2π) | 1/s ("times a second") | as R; 0 at rest |
| `toothPeriodS` | 2π / (z₁ |ω₁|) | s | absent at rest |
| `leastDriverTeeth` | (5), with r = `rippleTargetShare` | — | present when r is given |
| `leastTeethBound` | π / arccos(1 − r), the figure the least count is above (18.12 for 1.5 %); quoted in feedback | — | present when r is given |
| `pitchesShortFormula` K | (6) at C (`given-centres`) | — (pitches) | `infeasible`, `f08.sprockets-overlap`, when C ≤ R₁ + R₂; labelled approximate |
| `linksChosen` | K of (6) rounded up to the next even whole number (`given-centres`); the given number of links (`given-links`) | — | as K |
| `chainLengthM` | `linksChosen` × p | m (mm) | as K |
| `centreDistanceForLinksM` | (7) with `linksChosen` | m (mm) | as K; `given-links`: `infeasible`, `f08.chain-too-short`, when the number of links ≤ K(R₁ + R₂); labelled approximate |
| `touchingCentreDistanceM` | R₁ + R₂: the centre distance with the pitch circles touching | m (mm) | `given-centres` and `given-links`; More and the chain-too-short feedback |
| `touchingPitches` | K(R₁ + R₂): the pitches needed with the pitch circles touching | — | `given-centres` and `given-links`; More only |
| `diagnostics` | `f08.odd-links` when the given number of links is odd | — | the run stays `valid` |
| `drivenPinOffsetsM` | the z₂ pin centres of the driven sprocket measured from its own centre, (R₂ cos β_j, R₂ sin β_j) with β_j = π/2 + 2πj/z₂, one pin at the top; for drawing a still sprocket only, not a claim about its phase | m | present unless `too-few-teeth` (5.5-F30) |
| query `psiRad` ψ, `teethTurned` k | 2.4, (4) | rad (degrees); — | 0 ≤ χ ≤ 2π |
| query `strandDisplacementM` s | (4) | m (mm) | as above |
| query `chainSpeedMPerS` v | (3) at that ψ | m/s | as above; 0 at rest |
| query `carryingPinHeightM` | R₁ cos ψ | m (mm) | as above |
| query `carryingPinIndex` | the place in `pinPositionsM` of the carrying pin, (z₁ − k mod z₁) mod z₁ (revision 0.6) | — | as above |
| query `pinPositionsM` | the z₁ pin centres of the driver, (R₁ cos β_j, R₁ sin β_j) with β_j = π/2 − π/z₁ + χ + 2πj/z₁, and the next 8 pin centres of the strand, one pitch apart along it toward the driven sprocket from the carrying pin, at its height; mirrored in y → −y for a clockwise driver | m | as above; the drawing is made from these only (master U7) |

Signed speeds appear only in More and Solved problems; learner sentences give sizes with "counter-clockwise", "clockwise" and "the same way as the driver" (FS4, FS5).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) If z₁ or z₂ is below 7, the run is `unsupported`, `f08.too-few-teeth`, and nothing else is computed. (iii) Pitch radii and diameters, ratios, driven speed, chain speeds, ripple, rise and fall, ripple rate and tooth period. (iv) If r is given, the least driver tooth count. (v) `given-centres`: if C ≤ (R₁ + R₂)(1 + 1 × 10⁻¹²), the run is `infeasible`, `f08.sprockets-overlap`, and the length outputs (`pitchesShortFormula`, `linksChosen`, `chainLengthM`, `centreDistanceForLinksM`) are empty with that reason; otherwise K, the whole links (rounding K − 1 × 10⁻⁹ up, then up again to even, so that a K that is already an even whole number within rounding is kept), the chain length, the centres (7) and the touching pitches. `given-links`: if the number of links ≤ K(R₁ + R₂), the run is `infeasible`, `f08.chain-too-short`, and `linksChosen`, `chainLengthM` and the centres are empty with that reason; otherwise (7), with the diagnostic `f08.odd-links` if the number is odd. In both length modes the two touching figures are given, also in an `infeasible` run (revision 0.5). There are **no branches beyond the named states and no iteration**. The outputs of step (iii) stay valid in an `infeasible` run: they do not depend on C or n.

**States and sentences** (the state appears in words beside the drawing, not by colour alone; U6):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| Turning | ω₁ ≠ 0, valid | `valid` | A001: "The chain rides on the corners of a polygon. Its straight part rises and falls {rise} mm and its speed changes between {v_min} and {v_max} m/s, {rate} times a second." |
| Driver at rest | ω₁ = 0 | `valid`; every speed and the rate 0; no tooth period | "The sprocket is not turning, so the chain is still. Its pitch circle is {d₁} mm across." |
| **Too few teeth** | z₁ or z₂ a whole number from 1 to 6 | `unsupported`, `f08.too-few-teeth`; no values | "This lab works with sprockets of 7 teeth or more. With fewer, the chain swings up and down so much that a straight strand is no longer a fair picture." |
| **Sprockets overlap** | `given-centres`, C ≤ R₁ + R₂ | `infeasible`, `f08.sprockets-overlap`; no length | "The sprockets would touch. Move the shafts apart." |
| **Chain too short** | `given-links`, links ≤ K(R₁ + R₂) | `infeasible`, `f08.chain-too-short`; no number of links, chain length or centres | "{links} links will not go round both sprockets. Even with the sprockets touching, the chain needs more than {touching} pitches." |
| Odd number of links | `given-links`, links odd | `valid`, diagnostic `f08.odd-links` | "An odd number of links needs one special cranked link. Most chains have an even number." |
| Whole links chosen | `given-centres` | `valid` | A003: "For centres of about {C} mm the chain needs {K} pitches. Round up to {links} links, an even number, and move the shafts apart to {C_links} mm." |

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Teeth not whole | z₁ or z₂ not a whole number | `invalid-input`, `f08.teeth-not-whole` | "A sprocket has a whole number of teeth." |
| Links not whole | K not a whole number | `invalid-input`, `f08.links-not-whole` | "A chain has a whole number of links." |
| Outside the range | z below 1 or above 150; any other value outside 2.2 | `invalid-input`, `f08.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key, including a key of another mode; a `lengthMode` word outside its three values, or a query angle that is not finite (revision 0.5) | `invalid-input`, `f08.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |
| Query outside one turn | χ < 0 or χ > 2π; any query on an `unsupported` run | query `unsupported`, `f08.angle-outside-turn` or `f08.no-drive` | Not reachable by a learner; export and tests only: "That angle is outside one turn of the sprocket." and, for `f08.no-drive` (also the answer for an `invalid-input` run; a query on an `infeasible` run is answered, since the driver turns all the same), "There is no drive to turn for this case." (revision 0.5) |
| Snapshot of another model or setting (revision 0.5) | `solverConfig` not `{}`, or another topic, model, model version, schema version or convention | `unsupported`, `f08.unsupported-snapshot` | Not reachable by a learner: "This saved case was made for a model, version or setting that this page does not have." |
| Handle at its limit | A002 at 9 or 25 teeth; A003 at 400 or 600 mm | not a model state | "The sprockets on this rig have 9, 17 or 25 teeth." / "The shafts on this rig can be 400, 500 or 600 mm apart." |

In the range sentence (revision 0.5) {quantity}, {low} to {high} and {unit} read: "pitch", 5 to 100 mm; "number of teeth on the driver" or "on the driven sprocket", 1 to 150; "driver speed", -400 to 400 rad/s; "centre distance", 20 to 10000 mm; "number of links", 4 to 4000; "ripple figure", 0.022 to 9.9 percent.

There are **no events** and **no singular states**. With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). In the Experiment none of these invalid states can occur (no free entry); they exist for imports and tests.

### 2.7 What F08 owns, and what it consumes (candidate, not frozen)

F08 owns exactly these equations (master P2; plan FM1 "sprocket and scoped polygonal action"):

1. The pitch circle of a sprocket, (1), from the chain pitch (a chord) and the tooth count.
2. The mean speed ratio of a chain drive from its tooth counts, (2), with both sprockets turning the same way, and the statement that the pitch diameters are not in that ratio.
3. The polygonal action on the driving sprocket: the chain speed at each angle (3), its greatest, least and mean values, the ripple share, the rise and fall of the strand, the ripple rate and tooth period, the strand displacement query (4), and the least tooth count for a ripple below a figure (5).
4. The chain length in pitches by the short formula (6), the rounding to an even whole number of links, the centre distance for whole links (7), and the states `chain-too-short`, `sprockets-overlap` and `odd-links`.

F08 consumes:

| From | What F08 needs | Status | Gap found (5.5) |
|---|---|---|---|
| G01 (draft 0.2-draft, another session; on this branch) | (a) The speed ratio between two shafts written in full as ω₂/ω₁, driven over driver, signed: positive when both turn the same way (G01 equation 4, as for its internal pair); (b) the driven speed ω₂ = (ω₂/ω₁) ω₁ (G01 equation 5); (c) a tooth count is a whole number. F08 restates each in one sentence (plan 7.2 G-1), so nothing fails if G01 words it differently | Learning prerequisite only (FD-7); no code edge; no G01 function is called | G01 uses **p for its circular pitch, an arc** (π m), where F08's pitch is a chord (5.5-F15); G01 uses r, a and its own frame ID (5.5-F16); G01's pitch-line speed ω r is only the greatest chain speed (5.5-F17); G01 now has a model API, which the plan's G-6 said did not exist (5.5-F18) |
| G01 | Not used: d = m z, the module, base, tip and root circles, the gear ratio G (larger over smaller), the meshing test, the choice of a tooth pair | — | F08's ratio of teeth z₂/z₁ is not G01's G for a step-up drive (5.5-F19) |
| F05 (draft revision 0.3, read on `claude/phase-b-friction` at `abe009b`; not approved) | Candidate, **optional and display-only**, through F05's geometry entry `beltGeometry` (F05 2.7, its fixture F05-F33), with `drive` `open`, `driverDiameterM` = 2R₁ and `drivenDiameterM` = 2R₂, no thickness, slip or speed: (a) `given` `centre-distance` at the wanted centre distance, output `beltLengthM`, for the More comparison "the chain treated as a belt on the pitch circles" (90.92 pitches for the preset); (b) the **inverse direction**, `given` `belt-length` with `beltLengthM` = links × p, output `centreDistanceM`, for the second figure of that comparison (508.7 mm for 92 links, which is a centre distance, not a length); (c) `tangentPoints` with `given` `centre-distance` at `centreDistanceForLinksM`, for drawing the chain's straight runs as plain lines in A003. **A belt too short to fit:** call (b) can return `infeasible`, `f05.belt-too-short`, for a chain that F08 accepts, because F08's limit is the short formula at touching, which is a little below the exact belt: 7 and 12 teeth with 16 links need 15.87 pitches by the short formula and 16.06 by the belt, and F08 puts the shafts 50.0 mm apart against 48.96 mm touching (f08:L344, L345; F05 5.5-F19). F08 then omits that belt figure, shows no number for it, and keeps every output of its own as it is. Call (c) is made at a centre distance above R₁ + R₂, so it has a belt. F08's own model computes none of the three | Candidate edge proposed here (WD-4). Checked against F05 revision 0.3 (5.5-F35): the same frame and order of centres, driver at the origin; the touching boundary C > R + r matches F08's; `beltGeometry` accepts diameters of 0.01 to 5 m, centre distances of 0.01 to 30 m and belt lengths of 0.05 to 500 m, which holds every F08 pitch circle (0.0115 to 4.775 m, f08x:L100) and every chain that passes F08's tests (0.06 to 400 m); A003, the only user of (c), lies inside. Until the edge is approved, More omits the comparison and A003 draws the two sprockets with their chain on the teeth only, with the number of links in words | The plan's FM1 says F08 consumes nothing but G01, yet its preset table and FE2 row use F05's geometry (5.5-F2) |

F08 does **not** own: the idea of a signed speed ratio (G01); the belt length on two circles, the centre distance for a belt length and the tangent geometry (F05); the driven sprocket's own ripple and the true strand geometry (out of scope); any load, tension or power of a chain.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, chiSI)`. Snapshot: topicId `F08`, modelId `f08-chain-drive`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-xy-ccw-v1`, solverConfig `{}`.

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | The driver's turned angle χ in radians since a handover, [0, 2π], endpoints included. Every displayed or exported value at an angle is an exact closed-form query (f08:L19 to L24). Because the chain advances exactly z₁ pitches per turn, the picture at χ = 2π is the picture at χ = 0 with every link moved on by whole pitches, so Play loops one turn without a jump |
| Time and Play | A001 and A002 offer Play: χ advances at the real |ω₁| slowed **100 times** `[New]` (at 300 rev/min one tooth every 1.18 s on screen; f08:L14). Every frame is a model query; the renderer computes nothing (master U7). Pause keeps χ. The numbers shown are always those of the real speed, and the screen says "Shown 100 times slower" |
| Cursor and Step | χ is the cursor, not a parameter (master S3). Step moves it by one tenth of a tooth (2π/(10 z₁)); arrow keys do the same. A new committed case resets χ to 0 (a handover) |
| Reduced motion | Play is replaced by Step; nothing moves by itself |
| Export grid | 100 equal intervals of χ over one tooth, [0, 2π/z₁], both ends included, plus the cursor row |
| Plot | Chain speed against driver angle over three teeth, as a **share of the greatest speed** on a fixed axis from 90 % to 100 % `[New]` (the lowest point in the model's domain is 90.10 % at 7 teeth, f08:L40), labelled "The axis starts at 90 %"; table alternative with the same points |
| Convergence | Not applicable: no numerical method runs in the model. The reference script's stepped walk agrees with the closed forms to 6 × 10⁻¹¹ (5.2) |

## 3. Teaching content and experiment design

Learner text: `draft/content.md` (content version `F08-content-0.3`), one block per ID: `F08-intro`; `F08-C1` to `F08-C6`; figure briefs `F08-FIG1` to `F08-FIG9` (FIG6 the whole chain of 92 links; FIG7 to FIG9 the drawings of the three worked problems); `F08-A001` to `F08-A003`; `F08-P001` to `F08-P006`; `F08-P101` to `F08-P108`; `F08-summary`. This section is the design; the manuscript holds the learner wording.

### 3.1 Overview (route `intro`)

- **Application and question.** A bicycle chain and a conveyor drive; the driving question (1.3). Figure F08-FIG1 (original, procedural): a driving and a driven sprocket joined by a chain, both turning arrows drawn the same way.
- **Prerequisite refresher.** Two sentences and one link: "In Gear terminology and ratio you met the velocity ratio ω₂/ω₁, the speed ratio with its sign. A chain turns both sprockets the same way, so its ratio is positive, and you find it by counting teeth."
- **Outcomes.** The three objectives of 1.2 in learner words. **Effort.** "About 45 minutes (an estimate)." `[New]`, not measured (1.1, 5.5-F21).
- **Teaching values.** The sentence of 1.3.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Figures are stills of the Experiment or drawings in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F08-C1 | Pitch and the pitch circle | "The pitch is the straight distance from one pin centre to the next. On a sprocket the pins sit at the corners of a polygon whose sides are one pitch long. The circle through the pin centres is the pitch circle. For 17 teeth of 15.875 mm pitch it is 86.4 mm across." (f08:L12) "In gears you met a circular pitch measured along the arc. A chain's pitch is straight." | F08-FIG2: one sprocket as a polygon of pins, one side marked p, the pitch circle through the corners, an arc crossed out | M-c | "Is the pitch circle's circumference more or less than 17 pitches?" |
| F08-C2 | Count teeth for the ratio | "Every tooth that passes takes one pitch of chain. In one turn the 17-tooth driver takes 17 pitches, and the 38-tooth sprocket needs 38 for a turn. So it makes 17/38 of a turn: 134.2 rev/min when the driver makes 300, the same way round. The pitch diameters, 86.4 and 192.2 mm, are not in quite the same ratio." (f08:L15, L16) | F08-FIG3: the two sprockets with their teeth numbered and both turning arrows | M-b | "Would the diameters give the same answer?" |
| F08-C3 | Riding on corners | "The pin that carries the straight part of the chain moves round the pitch circle. Only the part of its speed along the chain moves the chain. On the radius at right angles to the straight part (the top, when the driver turns counter-clockwise) all of it does: 1.357 m/s. This corner-to-corner jerk is called polygonal or chordal action. Just before the next pin takes over, the pin is tilted by half a tooth and only 1.334 m/s goes along the chain." (f08:L13) | F08-FIG4: the carrying pin at ψ = 0 and at ψ = π/z, its velocity arrow and the part along the strand | M-a | "Where is the carrying pin when the chain is fastest?" |
| F08-C4 | More teeth, less ripple | "The ripple depends only on the number of teeth: 1 − cos(180°/z). With 9 teeth it is 6.03 %, with 17 it is 1.70 %, with 25 only 0.79 %. Doubling the teeth cuts it to about a quarter. A big sprocket with few large pitches ripples as much as a small one with the same few teeth." (f08:L30, L34, L38; f08x:L65) | F08-FIG5: three sprockets of 9, 17 and 25 teeth with their speed traces on one 90 % to 100 % axis | M-e | "If you keep the teeth but double the pitch, does the ripple change?" |
| F08-C5 | Mean speed and how often it ripples | "On average the chain moves one pitch for every tooth that passes: mean speed = teeth × pitch × turns per second, 1.349 m/s for the preset. That is a little less than the greatest speed. The speed ripples once per tooth: 85 times a second at 300 rev/min." (f08:L13, L14) | F08-FIG4 with the speed trace over three teeth | M-a | "How many ripples are there in one turn?" |
| F08-C6 | A whole number of links | "A chain is made of whole links, and usually an even number, so that inner and outer links take turns. Work out the pitches it needs, round up to an even whole number, and move the shafts apart to suit. Rounding up means the shafts never end closer than wanted; some books take the nearest even number. For centres of 500 mm the preset needs 90.85 pitches: use 92 links and set the centres at 509.2 mm. A chain must also have more pitches than the formula gives with C = R₁ + R₂." (f08:L64, L65, L174) The three parts of K and the turning round of the formula are explained; a real drive has one adjustable shaft | F08-FIG6: the whole chain round both sprockets with the centre distance marked | M-d | "Why not cut the chain at 91 links?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five per activity (X1, V2). The activity choice is one selector (A001 A chain on a polygon, A002 Choose the number of teeth, A003 Count teeth, not diameters) and is outside the five-control count, as in F01, F03 and F07. Entry (FA4): the 17-tooth driver with a few links of chain leaving it along a straight strand, at rest, no numbers, nothing moving, one instruction sentence (plan 6.8 heading 7). No justified number on entry. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F08-A001) | A chain on a polygon | "Turn the sprocket slowly and watch the straight part of the chain." | Play/Pause; Step; Reset this; More; Next | "The chain rides on the corners of a polygon. Its straight part rises and falls 0.74 mm and its speed changes between 1.334 and 1.357 m/s, 85 times a second." (f08:L13, L14) The carrying pin is ringed; the magnified height gauge (4) shows the rise | v = ω R cos ψ; the speed against driver angle (2.8 plot); mean 1.349 m/s = z p n; the tooth period 0.0118 s |
| 2 (F08-A002) | Choose the number of teeth | "Choose 9, 17 or 25 teeth and compare." | Teeth (9, 17, 25); Play/Pause; Reset this; More; Next | "With 9 teeth the speed ripples by 6.03 %. With 17 it is 1.70 %, and with 25 it is 0.79 %." The previous choice's trace stays on the plot, labelled, for comparison (f08:L30, L34, L38) | The table of ripple against teeth, 7 to 40 (f08:L40 to L52); 1 − cos(π/z) ≈ π²/(2z²); the rise and fall 1.40, 0.74, 0.50 mm; the mean speeds 0.714, 1.349, 1.984 m/s, which rise with the teeth because each turn carries more pitches (5.5-F8) |
| 3 (F08-A003) | Count teeth, not diameters | "Count the teeth on both sprockets and find the driven speed. Then choose how far apart the shafts are." | Tap a sprocket (counts its teeth on screen, announced to a screen reader); centres (400, 500, 600 mm); Reset this; More; Next | After both counts: "17 teeth drive 38, so the driven sprocket makes 134.2 rev/min, turning the same way." After a centre distance: the "Whole links chosen" sentence of 2.6, for example "For centres of about 500 mm the chain needs 90.85 pitches. Round up to 92 links, an even number, and move the shafts apart to 509.2 mm." (400 mm: 78.34, 80 links, 413.3 mm; 600 mm: 103.39, 104 links, 604.9 mm; f08:L64 to L71) | The pitch diameters 86.4 and 192.2 mm and why their ratio, 2.225, is not 2.235 (the diameters would give 134.8 rev/min, f08:L16); the chain lengths 1270.0, 1460.5 and 1651.0 mm; when the F05 edge exists, the belt on the pitch circles, 90.92 pitches and 508.7 mm (WD-4) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F08-A001 | LO2 | Preset, χ = 0 (a pin has just taken over), at rest | Explored after one full tooth has passed under Play or Step and the speed trace shows a whole ripple; no score (X7) | The observation sentence | P001, P003, P004, P103, P104, P107 |
| F08-A002 | LO2, LO3 | Preset at 17 teeth, at rest | Explored after two different tooth counts have been played, or with reduced motion stepped through one tooth | The observation sentence; both traces on one axis | P004 to P006, P105 |
| F08-A003 | LO1, LO3 | Preset, both sprockets still, centres not chosen | Explored after both sprockets are counted and one centre distance is chosen | The two sentences | P001, P002, P003, P101, P102, P106, P108 |

Arrows and marks: the carrying pin ringed; its velocity |ω| R as a solid arrow at right angles to its radius and its part along the strand as a second arrow on the strand, both on one speed scale printed as a bar ("1 m/s") `[New]` (FA1 applied to speeds); the strand's height on the magnified gauge. Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("the chain's speed stays the same", "it changes a little", "it changes a lot"; in A003, for shafts set 100 mm further apart, "6 more links", "12 more links", "25 more links"), never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Pitch circle (1) and the mean speed ratio from tooth counts (2), with the sense | P001 | P003, P004 |
| M2 Chain speeds, ripple, rise and fall (3) | P001 | P003, P004 |
| M3 Chain length in whole links (6), the centre distance that suits them (7) and the test for a chain that is too short | P002 (C6 teaches the test) | P003 |
| M4 Least tooth count for a ripple below a figure (5) | P005 | P006 |

Mapping of the chapter plan's case names (finding 5.5-F1):

| Plan name (6.8 heading 8) | This file | Role |
|---|---|---|
| F08-W1 | F08-P001 | worked, M1, M2 |
| F08-W2 | F08-P002 | worked, M3 |
| F08-P1 | F08-P003 | practice, M1, M2, M3 |
| F08-P2 | F08-P004 | practice, M1, M2 |
| — (new) | F08-P005 | worked, M4 (5.5-F10) |
| — (new) | F08-P006 | practice, M4, M-e |
| heading 9 blueprint | F08-P101 to F08-P108 | assessment |
| heading 7, activities 1 to 3 | F08-A001 to F08-A003 | Experiment |
| starter section 5 | fixture F08-F0 | — |

All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, the drawing, the principle, substitutions with units, the result with its sense in words and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 opens A001, P002 opens A003; the others have no lab link (one preset, FD-2). Answers are checked with the rule of 3.6. Every practice case and assessment item lists its answer boxes with their units and its choices. Each worked case has its own drawing (F08-FIG7 to FIG9).

**F08-P001 (worked; M1, M2; plan W1).** A chain of 15.875 mm pitch runs on a 17-tooth driver and a 38-tooth driven sprocket. The driver turns at 300 rev/min counter-clockwise. Find (a) both pitch-circle diameters, (b) the driven speed and its sense, (c) the greatest, least and mean chain speed, the ripple and the rise and fall of the strand, (d) how many times a second the speed ripples.
1. 180°/17 = 10.588°, sin 10.588° = 0.18375. d₁ = 15.875/0.18375 = **86.4 mm**; likewise d₂ = 15.875/sin(4.737°) = **192.2 mm** (f08:L12, L15; ch:L233).
2. Count teeth: ω₂/ω₁ = +17/38 = +0.447; driven speed 300 × 17/38 = **134.2 rev/min, counter-clockwise**, the same way as the driver. The diameters are in the ratio 2.225, not 2.235: using them would give 134.8 rev/min, which is wrong (f08:L15, L16; ch:L234).
3. ω₁ = 300 × π/30 = 31.42 rad/s; R₁ = 43.20 mm. Greatest speed, carrying pin at the top: 31.42 × 0.04320 = **1.357 m/s**. Least, at a handover: × cos 10.588° = **1.334 m/s**. Mean: 17 teeth × 0.015875 m × 5 turns per second = **1.349 m/s** (f08:L13; ch:L235).
4. Ripple (1.357 − 1.334)/1.357 = 1 − cos 10.588° = **1.70 %**. Rise and fall 43.20 × (1 − cos 10.588°) = **0.74 mm** (f08:L14; ch:L235).
5. One ripple for every tooth: 17 × 300/60 = **85 a second** (f08:L14, L343).
Interpretation: the chain cannot slip, yet its speed ripples 85 times a second because it rides on the corners of a polygon (M-a).

**F08-P002 (worked; M3; plan W2).** A chain of 15.875 mm pitch joins a 17-tooth driver and a 38-tooth driven sprocket (the drive of P001). The shafts are to be about 500 mm apart. How many links does the chain need, how long is it, and where must the shafts be set?
1. (z₁ + z₂)/2 = 27.5; 2C/p = 2 × 500/15.875 = 62.992; ((38 − 17)/(2π))² × 15.875/500 = 11.17 × 0.03175 = 0.355. K = 27.5 + 62.992 + 0.355 = **90.85 pitches** (f08:L64; ch:L236).
2. Round up to an even whole number: K = **92 links**. Length 92 × 15.875 = **1460.5 mm**, exactly (f08:L65, L73; WD-6).
3. Centres for 92 links, from (7): K − A = 64.5, 8B = 89.37, √(64.5² − 89.37) = 63.80; C = 15.875/4 × (64.5 + 63.80) = **509.2 mm**, 9.2 mm further apart than wanted (f08:L65; ch:L237).
Interpretation: the short formula is approximate; a belt laid on the two pitch circles would give 508.7 mm (comparison only, ch:L237).

**F08-P003 (practice; M1, M2, M3; plan P1).** Pitch 19.05 mm; 21 teeth driving 57; driver at 480 rev/min clockwise; centres about 760 mm. Find the pitch diameters, the driven speed and its sense, the greatest, least and mean chain speed and the ripple, the number of links and the centres that suit them, and whether a chain of 60 links could go round the sprockets.
Hints: (1) "d = p / sin(180°/z); count teeth for the speed." (2) "Round the pitches up to an even whole number, then use the quadratic for the centres."
Solution: **127.8 mm** and **345.8 mm**; **176.8 rev/min, clockwise**; **3.212**, **3.176**, **3.200 m/s**; ripple **1.12 %**; 119.61 pitches, so **120 links** (2.286 m); centres **763.7 mm** (f08:L81 to L88; ch:L245 to L249). 60 links: **no**: with C = R₁ + R₂ = 236.8 mm the chain already needs 66.50 pitches (f08:L337, L339). Slips: 127.3 or 345.6 mm (the pitch taken along the arc); 119 links (rounded down).

**F08-P004 (practice; M1, M2; plan P2).** Pitch 12.7 mm, driver at 600 rev/min, speed ratio 3 to 1 down. Compare 11 teeth driving 33 with 25 teeth driving 75: pitch diameter of the driver, greatest, least and mean chain speed, ripple, rise and fall, how many times a second the speed ripples, and the driven speed. Which runs smoother?
Hints: (1) "Both drives have the same ratio, so the same driven speed." (2) "The ripple depends on the driver's teeth only."
Solution: 11 teeth: **45.1 mm**, **1.416**, **1.359**, **1.397 m/s**, **4.05 %**, **0.91 mm**; 25 teeth: **101.3 mm**, **3.183**, **3.158**, **3.175 m/s**, **0.79 %**, **0.40 mm**; both **200.0 rev/min**, the same way as the driver. The 25-tooth drive runs smoother, with about a fifth of the ripple, although it moves the chain more than twice as fast The speed ripples **110** and **250** times a second (f08:L93, L99; f08:L91 to L101; ch:L251 to L257).

**F08-P005 (worked, new; M4, M1).** A conveyor chain's speed must not ripple by 2 % or more. (a) What is the least number of teeth on the driver? (b) With 12.7 mm pitch at 200 rev/min, find its pitch diameter and the greatest, least and mean chain speed. (c) The conveyor sprocket must turn 2.5 times slower: how many teeth does it need, and how fast does it turn?
1. 1 − cos(180°/z) < 0.02 means cos(180°/z) > 0.98, so 180°/z < 11.48°, z > 15.68: **16 teeth**. Check: 15 teeth ripple 2.19 %, 16 teeth 1.92 % (f08:L103).
2. d = 12.7/sin(11.25°) = **65.1 mm**; ω = 20.94 rad/s; speeds **0.682**, **0.669**, **0.677 m/s** (f08:L105, L106).
3. 16 × 2.5 = **40 teeth**; 200 × 16/40 = **80.0 rev/min**, the same way (f08:L108).

**F08-P006 (practice, new; M4).** (a) What is the least number of teeth for a ripple below 0.5 %? (b) A 32-tooth sprocket of 25.4 mm pitch and a 16-tooth sprocket of 50.8 mm pitch, each the driver of its own drive: find both pitch diameters and both ripples. Which runs smoother?
Hints: (1) "z must be greater than 180° / arccos(1 − r)." (2) "The ripple depends on the teeth, not on the size."
Solution: (a) z > 31.40, so **32 teeth** (31 gives 0.51 %) (f08:L111). (b) **259.1 mm** and **260.4 mm**, almost the same size; ripples **0.48 %** and **1.92 %**: the 32-tooth sprocket runs smoother, with a quarter of the ripple (f08:L113 to L120; M-e). Slips: 31 teeth; 258.7 mm for either sprocket (the pitch taken along the arc: both have the same teeth × pitch).

### 3.5 Assessment (route `assessment`)

Unseen items, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f08_reference.py`; item wording is draft `[New]`. Every item that names a sense of rotation draws it with a curved arrow.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F08-P101 | LO1 | "A chain of 12.7 mm pitch runs on a 19-tooth driver and a 47-tooth driven sprocket. The driver turns at 720 rev/min counter-clockwise. Find both pitch diameters and the driven speed. Which way does the driven sprocket turn?" | 77.2 mm and 190.1 mm; 291.1 rev/min, counter-clockwise (f08:L125, L128) | (1) "d = p / sin(180°/z)." (2) "Count teeth for the speed." | 292.2 rev/min: "You used the ratio of the pitch diameters. Count teeth: 720 × 19/47." (f08:L129) 76.8 or 190.0 mm: the pitch taken along the arc (f08:L300, L301). 1781.1 rev/min: the ratio upside down (f08:L310). Clockwise: "A chain turns both sprockets the same way." |
| F08-P102 | LO1 | "A 15-tooth driver of 15.875 mm pitch turns at 900 rev/min. The driven sprocket must turn at 300 rev/min. How many teeth does it need, and what is its pitch diameter?" | 45 teeth; 227.6 mm (f08:L131) | (1) "The slower sprocket needs more teeth: z₂ = z₁ × n₁/n₂." (2) "d = p / sin(180°/z)." | 229.1 mm: "That is three times the driver's 76.4 mm. Pitch diameters are not in the ratio of the teeth; use d = p / sin(180°/45)." (f08:L132) 227.4 mm: the pitch taken along the arc (f08:L302). 5 teeth: "The slower sprocket needs more teeth, not fewer." |
| F08-P103 | LO2 | "A 13-tooth driver of 19.05 mm pitch turns at 400 rev/min. Find the greatest, least and mean speed of the chain." | 1.667, 1.619 and 1.651 m/s (f08:L136) | (1) "Greatest: ω R; least: ω R cos(180°/z)." (2) "Mean: teeth × pitch × turns per second." | 1.667 for the mean: "π d n is the speed of a pin on the pitch circle, which is the greatest chain speed. The mean is z p n." (f08:L138) |
| F08-P104 | LO2 | "The sprocket turns at a steady speed and the chain cannot slip. Why does the chain's speed still ripple? Choose one." (A) "The pin carrying the chain moves on a circle, so its speed along the chain changes." (B) "The chain slips a little on each tooth and then catches up with the sprocket." (C) "The links stretch a little and spring back each time a tooth takes the load." (D) "The sprocket itself speeds up and slows down a little once for every tooth." | (A) | (1) "Look at the pin that carries the chain." (2) "Which part of its velocity moves the chain?" | (B): "A chain cannot slip: each tooth holds a pin." (C): "The links are rigid in this model, and the speed still ripples." (D): "The sprocket turns steadily; the chain's speed ripples all the same." |
| F08-P105 | LO3 | "A chain's speed must ripple by less than 1.5 %. What is the least number of teeth on the driver?" | 19 (f08:L141) | (1) "1 − cos(180°/z) < 0.015." (2) "z must be greater than 180° divided by the angle whose cosine is 0.985." | 18: "18 teeth give 1.52 %, just above 1.5 %. The ripple must be below the limit." |
| F08-P106 | LO3 | "Pitch 12.7 mm, 15 teeth driving 45, shafts about 450 mm apart. How many links should the chain have, how long is it, and how far apart must the shafts then be?" | 102 links; chain length 1295.4 mm (the box is in mm); 453.1 mm (f08:L144, L145) | (1) "K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/2π)² p/C." (2) "Round up to an even whole number, then solve for C." | 101: "Round the pitches up, not down, and finish on an even number of links." (f08:L146) |
| F08-P107 | LO2 | "An 11-tooth driver of 25.4 mm pitch turns at 150 rev/min. By how much does the straight part of the chain rise and fall, and how many times a second does its speed ripple?" | 1.83 mm; 27.5 times a second (f08:L151) | (1) "Rise and fall: R (1 − cos(180°/z))." (2) "One ripple per tooth: teeth × turns per second." | 2.5: "That is turns per second. Each turn has 11 teeth, and each tooth gives one ripple." (f08:L152) |
| F08-P108 | LO3 | "Pitch 15.875 mm, 19 teeth driving 57. The chain has 110 links. How far apart must the shafts be? Could a chain of 64 links be used on these sprockets?" | 563.3 mm; no: even with the pitch circles touching (192.3 mm apart) the chain needs 65.25 pitches (f08:L154, L155) | (1) "Solve the length formula for C: C = (p/4)[(K − A) + √((K − A)² − 8B)]." (2) "Work out the pitches needed when the pitch circles touch." | "Yes" for 64: "Find the pitches needed with the two pitch circles just touching, and compare that with 64." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field, and atol in that same unit. The `answerRule` entries of the fixtures hold answer, expected and atol in the unit of the box, named in each entry (ripple in percent), **not in SI**; the model fixtures of 5.1 are in SI and name a unit for every expected number. The typed number is compared as it stands: the model's SI value is first converted to the box's unit. Learner text asks for at least five figures in a sine and rounding only at the end (a sine cut to four figures can move 101.3 mm to 101.4 mm). Proposed values `[New]`, pending FF-15 (as F03 and F07 3.6):

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| pitch-circle diameter | 0.06 mm | 0 | 77.2 and 190.1 mm (P101); 227.6 mm (P102) | the pitch taken along the arc: 190.0 for 190.1 (P101), 227.4 for 227.6 (P102), 345.6 for 345.8 (P003), 258.7 for 259.1 (P006); 229.1 for 227.6 (P102) |
| chain length, centre distance | 0.05 mm | 0.002 | 1295.4 and 453.1 mm (P106); 563.3 mm (P108) | |
| rise and fall of the strand | 0.005 mm | 0.002 | 1.83 mm (P107); 0.91 and 0.40 mm (P004) | 1.03 for 1.83 (P107, the pitch used as the radius) |
| chain speed | 0.0005 m/s | 0.001 | 1.667, 1.619, 1.651 m/s (P103) | 1.667 for the mean 1.651; 1.619 for the greatest 1.667 (P103) |
| shaft speed | 0.05 rev/min | 0.002 | 291.1 rev/min (P101) | 292.2 for 291.1 (P101) |
| ripple | 0.005 (percentage points) | 0.002 | 1.70 % (preset) | |
| ratio | 0.0005 | 0.002 | | the diameter ratio 2.225 for the tooth ratio 2.235 |
| rate | 0.05 per second | 0.002 | 27.5 (P107) | 2.5 for 27.5 (P107) |
| teeth, links | exact | — | 45 (P102); 19 (P105); 102 (P106) | 44 (P102); 18 (P105); 101 (P106) |

The chain-speed rtol is set below the smallest difference between a greatest and a mean speed in the items (1.0 % at 13 teeth, f08:L136), so a greatest speed is never accepted for a mean; items with more than about 30 teeth would need a smaller tolerance and are avoided. A sense of rotation, a choice (P104) and a yes or no are marked separately from any number. The rise and fall has its own row because it is below 2 mm and printed to 0.01 mm: the 0.05 mm of the length row would be 12.5 % of P004's 0.40 mm (f08x:L101; 5.5-F31). The pitch-circle diameter has its own row with no relative part: the arc-pitch value z p/π is short of d by about πp/(6z), less than 0.05 mm + 0.2 % on a large sprocket (0.14 mm at 47 teeth of 12.7 mm, f08:L301; 5.5-F33). 0.06 mm accepts an answer rounded to one decimal and rejects every arc value of the lesson; a new item must have πp/(6z) above 0.06 mm (at 12.7 mm, fewer than about 110 teeth). The printed answer value is always accepted; 22 of 22 checks of the script's section 8 and 20 of 20 of its section 11 behave as intended (f08:L183 to L206, L314 to L335); the three rows of section 8 that mark a diameter with the length rule are replaced by section 11. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.8 heading 9, draft): "A chain cannot slip, but it rides on a polygon. Count teeth for the ratio, and use more teeth for a smoother drive."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Pitch-circle diameter | d = p / sin(180°/z) | p is the straight pin-to-pin distance |
| Speed ratio | ω₂/ω₁ = +z₁/z₂; n₂ = n₁ z₁/z₂ | mean over whole teeth; both turn the same way |
| Chain speed | greatest ω R; least ω R cos(180°/z); mean z p n/60 (n in rev/min) | driver at steady speed; strand running onto the driver kept parallel to the line of centres |
| Ripple | 1 − cos(180°/z) of the greatest speed, z n/60 times a second | depends on the teeth only |
| Least teeth for a ripple below r | the next whole number above 180° / arccos(1 − r) | |
| Chain length | K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/2π)² p/C, rounded up to an even whole number | approximate; rounding up leaves the shafts no closer than wanted |
| Chain too short | the links must be more than K at C = R₁ + R₂ | pitch circles only |

- **Limitations** (FE2, FE3): rigid links; a strand kept parallel to itself; the driven sprocket's own ripple left out; the length formula approximate; nothing about loads, wear, noise or life. The chains and speeds are teaching values.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Slider-crank forces and torque (D01), the next entry of the catalogue, linked by title with its true status (not labelled available). Back links: Gear terminology and ratio, "where the speed ratio and its sign come from"; Belt geometry and speed ratio, "the belt that a chain replaces".
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the drive seen along the shafts; instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip right (in A001 and A002 the chain speed now, its greatest and least, and the ripple; in A003 the two tooth counts, the driven speed and the links). Mobile: drawing, instruction, sentence, observation, controls, More. Advanced (More): numbers, equations (1) to (7), the speed plot, the ripple table, the pitch diameters and their ratio |
| Parameter schema | No numeric input in the Experiment. A001: Play and Step; A002: three tooth choices; A003: tap to count and three centre distances. Each commit is one case; hidden effective values (p, z₁, z₂, ω₁, C) are listed in More and exported |
| Diagram | A001, A002: the driver as its polygon of pins with the teeth sketched round it (a sketch: tooth form is not modelled, and the screen says so in More), the pitch circle dashed through the pin centres, the strand's links from `pinPositionsM`, the carrying pin ringed, its velocity and the part along the strand; a **magnified height gauge** beside the strand showing the carrying pin's height on a scale 20 times larger than the drawing, labelled "×20" `[New]`, because the rise of 0.74 mm is invisible at true scale (5.5-F6). A003: both sprockets with their teeth and their turning arrows (the driven one from `drivenPinOffsetsM`, its centre at the run's `centreDistanceForLinksM`); the chain on the teeth; its straight runs drawn only with the F05 edge (WD-4), as plain lines, since the model gives no link positions there; the centre distance marked. All positions and lengths from model outputs only (master U7, A3). Text alternative from the model, for example: "Driver turning counter-clockwise. The carrying pin is 5.3° past the top. The chain moves at 1.351 m/s, between 1.334 and 1.357 m/s." |
| Visualization policy (U7) | `2d-only` (plan 6.8 heading 10): the sprockets, the pins and the strand all lie in one plane, and the ripple is a motion in that plane. A 3D view would show the side plates and rollers, which the model does not contain, and would hide the polygon the learner must see. No 3D dependency or asset |
| Plot | 2.8: speed against driver angle over three teeth, share of the greatest speed, axis 90 % to 100 %, the cursor marked; in A002 the previous trace kept, labelled with its tooth count; table alternative |
| Playback | Play, Pause and Step as 2.8; slowed 100 times and said so; reduced motion: Step only |
| Construction | Not applicable: no graphical construction method is taught (L3) |
| Compare, feedback, saved observation | A002 keeps the previous tooth count's trace and ripple beside the current one with the change named (U5); A003 shows the driven speed from the teeth and, in More, from the diameters, side by side. The learner may save an observation with the run to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; invalid input cannot occur in the Experiment (no free entry); an imported file with one is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F08"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-xy-ccw-v1"; `parametersSI` (every key of 2.2 present for the run, including hidden effective values); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, with "pins on the polygon corners", "strand parallel to the line of centres", "driven ripple not modelled", "length by the short formula", "model's lowest tooth count 7", "rounding band 1e−9", "touching band 1e−12"); `upstream` (G01 and, if approved, F05 identities and versions; G01 as a learning prerequisite has no model version); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5 present for the run, each a Numeric with its status and, where not valid, its reason; in an `infeasible` run the length quantities are empty values with status `infeasible` and the reason, never numbers; the short-formula values labelled `approximate`); `sampling` (coordinate "chi", unit "rad", start 0, end 2π/z₁, intervals 100, endpoints included); `cursor`; `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, two tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,pitch_m,driver_teeth,driven_teeth,driver_speed_rad_s,length_mode,centre_distance_m,links,ripple_target_share,pitch_radius_driver_m,pitch_radius_driven_m,speed_ratio,driven_speed_rad_s,chain_speed_max_m_s,chain_speed_min_m_s,chain_speed_mean_m_s,ripple_share,strand_rise_m,ripple_rate_hz,least_driver_teeth,pitches_short_formula,links_chosen,chain_length_m,centre_distance_for_links_m,status,reason` (cells that do not apply left empty). (2) The query at the export grid plus the cursor row: `row,chi_rad,psi_rad,teeth_turned,strand_displacement_m,chain_speed_m_s,carrying_pin_height_m,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe; numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs, the drawing at the cursor, the learner's observation, results (pitch diameters, driven speed with its sense in words, chain speeds and ripple, links and centres), assumptions, conclusion.

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f08 output; the chapter output prints three to six figures and is cited where it holds the number. **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the run's natural scale: p for lengths, in m; |ω₁| R₁ (or R₁ at rest) for chain speeds, in m/s; |ω₁| for shaft speeds, in rad/s; 1 for ratios, shares and pitch counts; z₁ |ω₁| / (2π) for rates. Teeth, links, states, statuses and codes must match exactly. For the tooth period the scale is the period itself, for angles 1 rad and for positions p. `draft/fixtures.json` holds these fixtures as pure data, written by `reference/make_fixtures.py`; every expected value there cites the output line that prints it and names its unit under `units`. Inputs are SI; shaft speeds given in rev/min below are converted by π/30, inputs and expected values alike. Unless stated: p 0.015875, z₂ 38, `lengthMode` `none`, no `rippleTargetShare`.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F08-F0 | Starter hand-check: p 0.0127, z₁ 20, z₂ 40, ω₁ 0 | R₁ 0.0405920779565229 (to six decimals 0.040592, **not** the starter's 0.040593); speed ratio 0.5 | ch:L259; f08:L5 to L8 | Starter check kept with its sixth decimal corrected (O-01, FD-11) |
| F08-F1 | Preset: z₁ 17, ω₁ 31.4159265358979 (300 rev/min) | R₁ 0.04319739226703; d₁ 0.0863947845340599; d₂ 0.192239353668876; speed ratio 0.447368421052632; tooth ratio 2.23529411764706; diameter ratio 2.22512683729292; driven 134.210526315789 rev/min, counter-clockwise; v_max 1.35708610200338; v_min 1.3339791322242; v_mean 1.349375; ripple 0.0170269003160982; rise 0.000735517692046111; rate 85; tooth period 0.0117647058823529 | ch:L232 to L235; f08:L11 to L17 | Ordinary nominal case |
| F08-F2 | Queries on F1 at χ = 0, 0.0923997839291116, 0.184799567858223, 0.277199351787335, 0.369599135716446 (0, ¼, ½, ¾, 1 tooth) and 0.923997839291116 (2.5 teeth) | ψ −0.184799567858223, −0.0923997839291116, 0, 0.0923997839291116, −0.184799567858223; s 0, 0.00395174748242842, 0.0079375, 0.0119232525175716, 0.015875, and 0.0396875 (at 2.5 teeth ψ = 0 and two teeth are turned); v 1.3339791322242, 1.35129701193977, 1.35708610200338, 1.35129701193977, 1.3339791322242; carrying-pin height 0.0424618745749839, 0.0430131198071046, 0.04319739226703, 0.0430131198071046, 0.0424618745749839 | f08:L18 to L24 | Query, handover and periodicity |
| F08-F3 | A002: F1 with z₁ 9 and with z₁ 25 | z₁ 9: d₁ 0.046415394852589, v_max 0.729091317411816, v_min 0.68512173085096, v_mean 0.714375, ripple 0.0603073792140916, rise 0.00139959540937344, rate 45; z₁ 25: d₁ 0.126662334869507, 1.98960730356286, 1.97391865570737, 1.984375, 0.00788529868552212, 0.000499385171325842, 125 | f08:L27 to L38 | Activity A002 |
| F08-F4 | Ripple share for z₁ = 7, 9, 11, 13, 15, 17, 19, 21, 22, 23, 25, 30, 40, 60, 100, 150 | 0.0990311320975809 … 0.0002193165251545 as printed; strictly falling; 22 teeth 0.0101785581190673, 23 teeth 0.00931405396366924 | ch:L238 to L242; f08:L39 to L56 | Ripple against teeth; the 1 % boundary |
| F08-F5 | R / (z p / 2π) for z = 17, 60, 150, 1000: a property of equation (1), not a model run (1000 teeth is outside the input range of 2.2) | 1.00571457304558, 1.00045707231898, 1.00007311192229, 1.00000164493596 | f08:L57 to L60 | Large-z limit (property) |
| F08-F6 | F1 with `given-centres`, C 0.5 | K 90.846794455018 (approximate); n 92; length 1.4605; centres 0.509204456649912; touching pitches 46.3246390661618 | ch:L236, L237; f08:L63 to L65, L72 | Preset length |
| F08-F7 | A003: F6 with C 0.4 and C 0.6 | C 0.4: K 78.3370363758591, n 80, length 1.27, centres 0.413313122604278; C 0.6: K 103.386108240074, n 104, length 1.651, centres 0.604891737733928 | f08:L66 to L71 | Activity A003 |
| F08-F8 | F1 with `given-links`, K 92 | centres 0.509204456649912; length 1.4605; no diagnostic | f08:L72 | Inverse length |
| F08-F9 | P003: p 0.01905, z₁ 21, z₂ 57, ω₁ −50.2654824574367 (480 rev/min clockwise), `given-centres` C 0.76 | d₁ 0.12781609196335, d₂ 0.345811844172599; driven −176.842105263158 rev/min (clockwise); v_max 3.21236876418094, v_min 3.17648925922484, v_mean 3.2004; ripple 0.0111691737748715; rise 0.000713800071181805; K 119.612887575242; n 120; length 2.286; centres 0.763725478675259 | ch:L244 to L249; f08:L79 to L88, L337 to L340 | Practice case; clockwise driver; on the same sprockets 60 links `infeasible` `f08.chain-too-short`, 68 links valid (centres 0.252647950839792 m, touching pitches 66.5031431555856) |
| F08-F10 | P004: p 0.0127, ω₁ 62.8318530717959; z₁ 11, z₂ 33; and z₁ 25, z₂ 75 | 11: d₁ 0.0450782122676296, v 1.41617380496947, 1.35880881528511, 1.397, ripple 0.0405070263855026, rise 0.000912992166868081, driven 200 rev/min; 25: d₁ 0.101329867895605, v 3.18337168570058, 3.1582698491318, 3.175, ripple 0.00788529868552212, rise 0.000399508137060674, driven 200 rev/min | ch:L250 to L257; f08:L89 to L101 | Practice case |
| F08-F11 | P005: `rippleTargetShare` 0.02; then p 0.0127, z₁ 16, z₂ 40, ω₁ 20.943951023932 | least teeth 16 (`leastTeethBound` 15.6817087689755); d₁ 0.0650980523726343; v 0.681705210322905, 0.668606435858893, 0.677333333333333; ripple 0.0192147195967696; driven 80 rev/min | f08:L102 to L109 | Worked case; method M4 |
| F08-F12 | P006: `rippleTargetShare` 0.005; p 0.0254, z₁ 32; p 0.0508, z₁ 16 | least teeth 32 (`leastTeethBound` 31.4028272825127); d₁ 0.25913834982941, ripple 0.00481527332780307; d₁ 0.260392209490537, ripple 0.0192147195967696 | f08:L110 to L120 | Practice case; size against teeth |
| F08-F13 | P101: p 0.0127, z₁ 19, z₂ 47, ω₁ 75.398223686155 (720 rev/min) | d₁ 0.0771592795263731; d₂ 0.190140727920129; driven 291.063829787234 rev/min, counter-clockwise | f08:L123 to L129 | Assessment answer |
| F08-F14 | P102: z₁ 15, z₂ 45, ω₁ 94.2477796076938 (900 rev/min) | driven 300 rev/min; d₂ 0.227577444040983; d₁ 0.0763545327228131 | f08:L130 to L132 | Assessment answer |
| F08-F15 | P103: p 0.01905, z₁ 13, ω₁ 41.8879020478639 (400 rev/min) | v_max 1.66717990731477; v_min 1.6187346891844; v_mean 1.651; rise 0.00115654439019203 | f08:L133 to L138 | Assessment answer |
| F08-F16 | P105: `rippleTargetShare` 0.015 | least teeth 19 (`leastTeethBound` 18.1152727846255); z₁ 18: ripple 0.0151922469877919 | f08:L140, L141 | Assessment answer |
| F08-F17 | P106: p 0.0127, z₁ 15, z₂ 45, `given-centres` C 0.45 | K 101.509531248412; n 102; length 1.2954; centres 0.453142812081932 | f08:L142 to L146 | Assessment answer |
| F08-F18 | P107: p 0.0254, z₁ 11, ω₁ 15.707963267949 (150 rev/min) | rise 0.00182598433373616; rate 27.5; ripple 0.0405070263855026 | f08:L147 to L152 | Assessment answer |
| F08-F19 | P108: z₁ 19, z₂ 57, `given-links` K 110; K 64; K 66 | 110: centres 0.563318156284981, touching pitches 65.2477330544698 (`touchingCentreDistanceM` 0.192312818109233); 64: `infeasible`, `f08.chain-too-short`; 66: centres 0.199101045082988 | f08:L153 to L156 | Assessment answer; **chain-too-short state** on both sides |
| F08-F20 | F1 with z₁ 7; z₁ 6; z₁ 3; z₂ 6 | z₁ 7: `valid`, ripple 0.0990311320975809; the others `unsupported`, `f08.too-few-teeth`, no values | f08:L159, L160 | **Too-few-teeth state** and its boundary |
| F08-F21 | F1 with z₁ 150 | d₁ 0.758030833514896; ripple 0.0002193165251545 | f08:L161 | Upper corner |
| F08-F22 | F1 with ω₁ 0 | d₁ as F1; every speed 0; rate 0; tooth period absent; ripple share and rise as F1; queries valid with v 0 | f08:L162 to L164 | Driver at rest |
| F08-F23 | F1 with ω₁ −31.4159265358979 | speed sizes as F1; driven −134.210526315789 rev/min (clockwise, the same way); query positions mirrored in y | f08:L165 | Sense of rotation |
| F08-F24 | Step-up: z₁ 38, z₂ 17, ω₁ as F1 | speed ratio 2.23529411764706; driven 670.588235294118 rev/min; v_max 3.01968870608496; v_min 3.00937493819164; v_mean 3.01625; ripple 0.00341550699333015; tooth ratio 0.447368421052632 | f08:L166 to L171 | Driver larger than driven |
| F08-F25 | z₁ = z₂ = 17, `given-centres` C 0.5 | speed ratio 1; driven 300 rev/min; K 79.992125984252 (= 17 + 2C/p) | f08:L172 | Equal sprockets |
| F08-F26 | F6 with C 0.139317069101468 (R₁ + R₂) and C 0.14 | `infeasible`, `f08.sprockets-overlap` (length outputs empty; speeds valid); C 0.14 `valid` | f08:L173; f08x:L204, L229 | **Sprockets-overlap state** on both sides |
| F08-F27 | F8 with K 91 | `valid`, diagnostic `f08.odd-links`; centres 0.501222937795568 | f08:L174 | Odd links |
| F08-F28 | F8 with K 46 and K 48 | 46: `infeasible`, `f08.chain-too-short` (touching pitches 46.3246390661618); 48: centres 0.153551877429532 | f08:L175, L177 | Chain-too-short state next to the boundary |
| F08-F29 | F6 with C 0.509204456649912 (where K is 92 to rounding) | n 92 (not 94) | f08:L178 | Rounding band |
| F08-F30 | Properties on F1: time average of v over one tooth; ω₁ doubled; p doubled | mean of (3) over a tooth equals v_mean (0.0429519402669253 m/s per rad/s; midpoint sum agrees to 3.6 × 10⁻¹⁰); speeds × 2, ripple unchanged; R × 2 | f08:L179 to L181 | Invariants |
| F08-F31 | F1 with z₁ 16.5; z₁ 0; z₂ 151; K 92.5 (`given-links`) | `invalid-input`: `f08.teeth-not-whole`; `f08.out-of-range`; `f08.out-of-range`; `f08.links-not-whole` | f08:L160, L176 | Whole-number and range rules |
| F08-F32 | F1 with, one at a time: p 0.0049; p 0.101; ω₁ 400.1; C 0.019; C 10.1; K 3; K 4001; r 0.0002; r 0.1 | `invalid-input`, `f08.out-of-range`, with the field | by rule (2.2, 2.6) | Single-field domains |
| F08-F33 | F1 with p NaN; without `driverTeeth`; `links` in `given-centres`; `centreDistanceM` in `none`; queries on F1 at χ = −0.01 and 2π + 0.01; any query on a `too-few-teeth` run; the answer rule of 3.6 against the printed answers and the slips, in the units of the boxes | `invalid-input`, `f08.not-valid`; queries `unsupported`, `f08.angle-outside-turn`, `f08.no-drive`; all as intended; the three length-rule diameter rows of section 8 are replaced by the diameter rows of section 11, and 1.03 mm for the rise of P107 is added (rejected) | by rule (master S2; 2.6, 2.8); f08:L183 to L206, L314 to L335 | Non-finite, missing, unknown keys; query domain; marking check |

Coverage of the template's categories: ordinary source-style cases F9 to F19 (new numbers, no source); independently derived nominal F0, F1, F6; limit and zero F20 to F22, F29; invalid cross-field F26, F28, F19; invalid single-field F31, F32, F33; singular: none; branch: the named states of 2.6 (too few teeth F20, sprockets overlap F26, chain too short F19, F28, odd links F27), each tested on both sides of its boundary; event: none; infeasible F19, F26, F28; unsupported F20, F33; symmetry and property F2 (periodicity, one pitch per tooth), F4 (falling), F5 (limit), F23 (mirror), F24, F25, F30; energy: not applicable (no forces in the model); grid convergence: not applicable (no numerical method in the model), replaced by the route agreement of 5.2; exact against approximate: the short formula against the belt on the pitch circles, F6 (comparison only, 2.4).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, and again on 24 December 2026 after the changes of revision 0.3; Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f08_reference.py`, exit 0 in about 2.4 s, 295 lines, output byte-identical on a second run, line-feed endings. Revision 0.3 added the two tie rules and the rise-and-fall answer row to the script; one output line changed (f08:L200, the name of the row), so no f08 citation moved. `reference/f08_extra.py` (214 lines of output, byte-identical on a second run) and `reference/make_fixtures.py` ran, and `reference/check_content.py` looked up the numbers of the manuscript. Largest disagreement between routes, per quantity (f08:L208 to L226; 185 comparisons in 17 quantities): pitch radius, closed form against bisection on the radius at which z chords of length p, each pin found by intersecting two circles, close after one turn, 1.7 × 10⁻¹⁵, and against the law of cosines, 1.9 × 10⁻¹⁵; greatest and least chain speed, closed forms against central differences of the walked carrying pin's position (the strand carried by the highest pin), 1.0 × 10⁻¹¹ and 5.8 × 10⁻¹¹; mean chain speed, z p n against the walked distance over the time, 6.0 × 10⁻¹⁴; distance walked over three teeth against 3p, 6.0 × 10⁻¹⁴; ripple share, against the walked (v_max − v_min)/v_max, 5.0 × 10⁻⁸ (relative to a share as small as 2 × 10⁻⁴ at 150 teeth; the absolute difference is below 1.1 × 10⁻¹¹); rise and fall, against the walked heights, 1.4 × 10⁻¹⁴; ripple rate, against the pins that carried the strand per second, 1.6 × 10⁻¹⁶; speed ratio, z₁/z₂ against the chain each sprocket takes per turn, both walked, 3.5 × 10⁻¹³; strand displacement, (4) against the summed walk, 5.0 × 10⁻¹⁵; short formula, against the short belt formula with R = z p/(2π), 1.8 × 10⁻¹⁶; belt on the pitch circles (comparison), closed form against its tangent points, 1.7 × 10⁻¹⁶; centre distance for whole links, (7) against bisection on K(C), 2.8 × 10⁻¹⁶; least tooth count, (5) against a search on the walked ripple, no disagreement in three cases; the time average of (3) over a tooth against z p n, 3.6 × 10⁻¹⁰ (4000-point midpoint sum). The walk uses the same idealisation as (3), a strand kept parallel to itself, so it checks the geometry, the handover and the arithmetic, not the idealisation itself (plan 12). Section 10 of the f08 output confirms that 66 of 66 cited chapter values print the same digits as this script (f08:L228 to L295).

**Executed for revision 0.4** (24 December 2026, `py -3.11 -B`, after the audit): `reference/f08_reference.py`, 345 lines, lines 1 to 295 byte-identical to revision 0.3, section 11 appended (f08:L297 to L345); `reference/f08_extra.py`, 232 lines, lines 1 to 214 unchanged, section 6 appended; `reference/make_fixtures.py` wrote `draft/fixtures.json` again; `reference/check_content.py` looked up the numbers of the manuscript. No model or application test exists.

**Draft model (revision 0.5).** `tests/model.test.ts` checks `model.ts` against `draft/fixtures.json`, read in place: all 554 expected entries of the 95 cases of the 34 fixtures are compared (`validOutputs`, a statement in words, by comparing the speed outputs with those of the same drive without a length and finding the length quantities empty; F5 through the exported equation (1)), and the 40 answer-rule entries of F33 are checked against the rule of 3.6, not against the model. `model.ts` was written from this file without opening `reference/*.py`, and no disagreement with a fixture was found.

**Property tests** (written in `tests/model.test.ts` at revision 0.5): the mean of v over any whole number of teeth equals z p n; the displacement grows by exactly p per tooth; the ripple share depends on z₁ only (unchanged by p and ω₁) and falls as z₁ rises; R > z p/(2π) and tends to it as z grows; the speed ratio is positive for every valid drive; mirroring the driver's sense mirrors every position and leaves every speed size unchanged; swapping z₁ and z₂ inverts the speed ratio; the short formula is symmetric in z₁ and z₂; the centres from (7) reproduce n in (6); K(C) rises with C beyond R₁ + R₂; the least tooth count for r gives a ripple below r and the count one less does not.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by 2.5; every speed sentence for the driven sprocket carries its sense or "the same way"; no sentence calls a drive smooth, quiet or strong enough (FE3); the infeasible sentences carry no centre distance.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (no numbers, X1 counts); A001 Play for one tooth, Pause, Step by keyboard, the gauge and the plot; A002 the three tooth counts with the previous trace kept; A003 both counts and the three centre distances; keyboard-only route; mobile route at 320 and 390 px; reduced motion (Play replaced by Step); save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2 | A003 | P001; P003, P004 | P101, P102 | F0, F1, F9, F10, F13, F14, F21, F23 to F25 |
| LO2 | C3, C4, C5 | A001, A002 | P001; P003, P004 | P103, P104, P107 | F1 to F4, F9, F10, F15, F18, F22, F30 |
| LO3 | C4, C6 | A002, A003 | P002, P005; P003, P006 | P105, P106, P108 | F4 to F8, F9, F11, F12, F16, F17, F19, F20, F26 to F29 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference output, the starter and the task brief. The plan is not edited; each is for its next draft or for faculty.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1, W2, P1 and P2; master L4 reserves `<topicId>-Pnnn` for problems, so "F08-P1" and "F08-P001" could be read as one ID | plan 6.8 heading 8; master L4 | F08-P001 to P006 and P101 to P108, with a mapping (3.4) |
| 5.5-F2 | FM1 says F08 consumes nothing from a model except G01's idea, but the plan's preset table and FE2 row give "508.7 mm with the chain treated as a belt on the pitch circles" and "90.92 pitches", which need the open-belt length on two circles, and the centre distance for a belt length, that F05 owns ("open/crossed tangent geometry"; F05 items 1, 3 and 6); A003 also needs F05's tangent points to draw the chain's straight runs. Computing them in F08 would give one equation set two owners (master P2) | FM1; FE2; plan 6.8 headings 6, 7; F05 SSOT 2.7 | A candidate, optional, display-only F05 edge (2.7, WD-4); without it the comparison is omitted and the runs are not drawn |
| 5.5-F3 | FM4 says chain lengths in m to three decimals; the plan prints 1.4605 m and 2.286 m. 92 × 15.875 mm = 1460.5 mm exactly, a tie at three decimals that the reference formatter prints as 1.461 (f08:L73) | FM4; plan 6.8 heading 6 | A chain length that is a whole number of pitches is exact and shown to 0.1 mm (WD-6) |
| 5.5-F4 | FM4 has no rule for a count of pitches (the plan prints 90.85), for a rise and fall below 1 mm (the plan prints 0.74 mm, two decimals, where FM4 gives sizes in mm to one), or for a ripple rate | FM4 | Rules added in 2.5 (WD-6) |
| 5.5-F5 | The starter's hand-check prints the pitch radius as 0.040593 m; it is 0.0405920779565229 m, 0.040592 to six decimals. The plan found this (O-01) and asked for the correction here (FD-11) | starter section 5; O-01; FD-11 | Corrected in 1.4 and F0 |
| 5.5-F6 | Activity 1 asks the learner to watch the strand rise and fall 0.74 mm and the speed change by 1.70 %; on an 86 mm sprocket neither can be seen at true scale | plan 6.8 heading 7 | A magnified height gauge (×20) and a speed plot on a 90 % to 100 % axis, both labelled (2.8, 4) |
| 5.5-F7 | LO3's "estimate a chain's length in whole pitches" has no action in the plan's activities, only "chain length in links" in activity 3's More | plan 6.8 headings 2, 7 | A003 adds the choice of centre distance (3.3) |
| 5.5-F8 | Activity 2 compares 9, 17 and 25 teeth at the same pitch and speed; the mean chain speed then rises with the teeth (0.714, 1.349, 1.984 m/s), so a plot in m/s would mix the ripple with the change of mean speed | plan 6.8 heading 7 | The plot shows the speed as a share of its greatest value (2.8); the mean speeds are in More (3.3) |
| 5.5-F9 | The plan sets no lower limit on the tooth count, though its own table starts at 7; the ripple reaches 9.90 % at 7 teeth (f08:L40), the strand's rise grows as the teeth fall, and the straight-strand picture weakens | plan 6.8 headings 5, 6 | The model's lowest tooth count is 7, with the named state `too-few-teeth` (WD-2) |
| 5.5-F10 | The assessment blueprint asks the learner to "choose the least tooth number for a ripple below a stated figure", but no solved problem teaches that method; master L2 needs a worked and a practice case for each method | plan 6.8 headings 8, 9; master L2 | P005 (worked) and P006 (practice) added (3.4) |
| 5.5-F11 | Misconception (e), "a sprocket's size alone, not its tooth number, sets how smoothly it runs", has no case in the plan that holds the size and changes the teeth | plan 6.8 heading 4 | P006 (b): 259.1 mm and 260.4 mm sprockets with ripples of 0.48 % and 1.92 % |
| 5.5-F12 | If both sprockets were animated at steady speeds while the chain's speed ripples, the picture would contradict the model; the driven sprocket's own ripple is out of scope (FF-8) | plan 6.8 headings 5, 7 | A003 is still; Play only in A001 and A002, which show the driver alone (WD-5) |
| 5.5-F13 | The FE2 row calls the short formula approximate "against 90.92 with the chain treated as a belt on the pitch circles". The belt is not the exact chain either; the exact length of a chain on two polygons depends on how the sprockets are phased. The difference is between two models (as plan 12 says), not the formula's error | FE2; plan 12 | Labelled as a comparison (2.4) |
| 5.5-F14 | FB6 says the ratio is "stated as a ratio of whole numbers"; the plan's own table gives "ratio of teeth 2.235", and G01 writes ω₂/ω₁ in full as a signed decimal | FB6; plan 6.8 heading 6; G01 2.2 | Both: "17 to 38" in words and ω₂/ω₁ = +0.447 (2.5) |

Findings against the G01 draft (revision 0.2-draft, branch `integration/wave1-2026-12-22`, written by another session; for its owner and FF-2):

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F15 | G01 defines the **circular pitch p = π m, an arc** on the pitch circle, with the letter p. F08's pitch p is a straight chord. A learner who comes from G01 brings the arc meaning, which is the plan's misconception (c). The plan's G-4 recorded circular pitch as "not stated" in the G01 starter; the draft now states it | G01 2.2, 2.3 equation 1; plan 7.2 G-4 | C1 contrasts the two in one sentence; "pitch p" always written in full (FL1) |
| 5.5-F16 | G01 uses r for the pitch radius, a for the centre distance and the frame ID `G-xy-ccw-v1`; F08 follows the plan with R, C and `F-xy-ccw-v1`. The axes and senses agree; the letters and IDs do not | G01 2.1, 2.2; FL1; FS1 | Kept as the plan (FD-4); for FF-2 |
| 5.5-F17 | G01's pitch-line speed v = |ω₁| r₁ is one steady speed. For a chain, ω R is only the greatest chain speed; the mean is z p n, smaller by (z/π) sin(π/z) | G01 2.3 equation 5 | Stated in 2.4 and in P103's feedback |
| 5.5-F18 | G01's draft exports a model (`solvePair`, `canMesh`, `selectPair`) where the plan's G-6 said no G01 API exists. FD-7 still applies: F08 imports none of it | G01 2.4; plan 7.2 G-6; FD-7 | Learning prerequisite only (2.7) |
| 5.5-F19 | G01's gear ratio G is the larger tooth count over the smaller, at least 1. F08's ratio of teeth z₂/z₁ equals G for a step-down drive but not for a step-up drive (0.447 for 38 driving 17) | G01 2.3 equation 7 | F08 calls z₂/z₁ "the ratio of teeth", never "gear ratio" (2.5) |
| 5.5-F20 | G01's ratio comes from no slip at the pitch point of two rolling pitch circles; a chain's mean ratio comes from counting teeth, and its pitch radii are not in proportion to the teeth. F08 can take G01's signed ratio as an idea but not its derivation | G01 2.3 equation 4 | F08 derives (2) itself (2.4) |

Topic-level findings:

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F21 | Master L1 asks the Introduction for an estimated effort; the chapter plan gives none and nothing is measured | 45 minutes as a labelled estimate `[New]` (1.1, 3.1), to be replaced by a measured figure; for the owner |
| 5.5-F22 | The model's lowest tooth count 7, the slow-down factor 100, the gauge magnification 20, the plot axis 90 % to 100 %, the speed scale and every `[New]` domain bound are unmeasured proposals | Kept as `[New]` |
| 5.5-F23 | The overlap and chain-too-short tests use the pitch circles only; real teeth stand out beyond them, so a real drive needs more room | Stated in 2.4 and in More; the model has no tip circle (out of scope) |
| 5.5-F24 | Revision 0.2 could not check the F05 edge, F05 having no specification then. Re-checked in revision 0.3 against F05 revision 0.2: it offers all three things needed; revision 0.2 of this file had not listed the second (the centre distance for a given belt length, which the 508.7 mm figure needs); and F05's input ranges are narrower than F08's | Edge stays a candidate, not approved (2.7) |
| 5.5-F25 | ψ is not in FL1; the plan uses it here for the carrying pin's angle, and F07 (revision 0.3) uses it for the angle round a band's wrap. The driver's turned angle needs a symbol too; χ is used here, also not in FL1 | For FL1 and FF-2; learner text uses words ("the sprocket has turned a quarter of a tooth") |
| 5.5-F26 | Revision 0.2 took k = ⌊χ z₁/2π⌋. In double precision a whole number of teeth often comes out just below the integer, leaving the old pin as carrier (535 of 11 448 cases, f08x:L96): the speed and height are the same either way, but ψ changes sign and the strand pins shift by one pitch. The touching test C ≤ R₁ + R₂ and the least tooth count had the same kind of tie | One band of 1 × 10⁻⁹ at the whole-number steps (2.4, (5), 2.6) and F05's band of 1 × 10⁻¹² for touching; script updated; no number changed |
| 5.5-F27 | Revision 0.2 used n for the whole number of links beside n₁ for a turning speed, and took n₁ in turns per second in "z p n", where FL1 makes n a speed in rev/min. A learner putting rev/min into the recap's z p n would be wrong by a factor of 60 | Links are K in (7) and `linksChosen` in the outputs; the learner formulas are z p n/60 and z n/60 with n in rev/min (2.4, 3.7) |
| 5.5-F28 | The Overview refresher named G01's ratio "speed ratio"; G01 calls ω₂/ω₁ the velocity ratio | 3.1 gives both names |
| 5.5-F29 | Two statements of 1.3 were loose or unsupported: that gear teeth "roll" on pitch circles, and that tracked vehicles and escalators run on sprockets "with many teeth" | 1.3 reworded |
| 5.5-F30 | A003 draws the driven sprocket with its teeth and chain, but no output gave its pin positions, so the drawing would have had to compute them (master U7) | Output `drivenPinOffsetsM` (2.5) |
| 5.5-F31 | The length tolerance of 0.05 mm is loose for a rise and fall below 1 mm (12.5 % of P004's 0.40 mm) | Own row, atol 0.005 mm (3.6) |
| 5.5-F32 | P105's answer (19 teeth for a ripple below 1.5 %) can be read from the ripple table of A002's More. The method is still the one taught, and the item is not changed | For faculty (FF-4): change the limit to one whose answer the table does not list, if the table is to stay |
| 5.5-F33 | Fixture F08-F5 used 1000 teeth, which the model itself rejects | 5.1 says it is a property of equation (1), evaluated outside the model |

Findings of the independent audit of revision 0.3 and what revision 0.4 did:

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F34 | **Marking error:** the length rule (0.05 mm + 0.2 %) accepted the pitch taken along the arc as a diameter on the larger sprockets (190.0 for 190.1 mm, 227.4 for 227.6, 345.6 for 345.8, 258.7 for 259.1; f08:L300 to L308) | A diameter row with atol 0.06 mm and rtol 0 (3.6); slips in the feedback and the answer-rule fixture |
| 5.5-F35 | The F05 edge needed its inverse direction stated as F05 now names it, and had no handling for a belt that cannot be fitted; F05 revision 0.3 offers `beltGeometry` with a domain that holds every F08 drive | 2.7 rewritten; F05 read at `abe009b` |
| 5.5-F36 | The driving question said "small sprockets", which suggests that size causes the ripple | "sprockets with few teeth" (1.3, manuscript) |
| 5.5-F37 | **For faculty (FF-4):** this topic rounds K **up** to the next even number, so that the shafts end no closer than wanted; some textbooks take the nearest even number. For the preset the two differ (90.85 pitches: 92 up, 90 nearest, with the shafts then 493.2 mm apart, f08:L342) | Rounding up kept; the reason and the other convention are stated to the learner (C6). Faculty to confirm |
| 5.5-F38 | The too-short chain was assessed (P108 (b)) but not taught or practised | Taught in C6, practised in P003 (60 links) |
| 5.5-F39 | Standard terms (polygonal or chordal action, strand, speed variation), school skills (cos⁻¹, square roots), drawings of the worked problems, the text alternative of the whole chain, the reasons behind (6) and (7), the ripple rate as a worked and practised step, answer boxes, a layout-free description of the carrying pin's angle | Added to the manuscript; FIG6 to FIG9; P001 (d), P004 |
| 5.5-F40 | The audit asked for an estimated effort in the Overview | Added as "About 45 minutes (an estimate)", as root L1 asks of the Introduction; U2's "do not invent duration" concerns an approved duration shown beside the section navigation, which stays absent |

Findings of writing the draft model (revision 0.5):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F41 | 2.2 made a non-empty `solverConfig` `unsupported` without a diagnostic code, and no code covered a snapshot of another model, version or convention | 2.6: `f08.unsupported-snapshot` |
| 5.5-F42 | For a chain that is too short, 2.6 emptied only the centres, while 4.1 and fixtures F9, F19 and F28 empty the length quantities | 2.6 follows 4.1 and the fixtures: links, chain length and centres are empty; the touching figures stay, since the sentence of the state quotes one |
| 5.5-F43 | 2.6 did not say what a query gives on an `infeasible` or `invalid-input` run, and `f08.no-drive` had no sentence; a length mode outside the three words and a query angle that is not finite had no code | 2.6: an `infeasible` run is answered; `invalid-input` gives `f08.no-drive`, with a sentence; the other two under `f08.not-valid` |
| 5.5-F44 | The words for {quantity}, {low}, {high} and {unit} in the range sentence were not stated | Stated under the table of 2.6 |
| 5.5-F45 | 1.1 gives the difficulty as "introductory to intermediate", while a manifest holds one value | `topic.ts` says `introductory` (four of the six problems); for faculty (FF-4) |

Findings of writing the adapter, view data and written sections (revision 0.6, stage A). The presentation points are provisional.

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F46 | The ring round the carrying pin needs to know which of the returned pins it is (revision 0.5, below) | 2.5: query output `carryingPinIndex` |
| 5.5-F47 | The manuscript's worked problem 2 quotes the belt on the pitch circles (508.7 mm) without condition; 2.7 omits the comparison until the F05 edge is approved, and F08's model does not compute it | Provisional: the sentence is left out of the written problem, and no straight run of chain is placed in any drawing (the screens of stage B drew them in two places until revision 0.7 removed them). The manuscript keeps the sentence |
| 5.5-F48 | The manuscript gives the Concepts' prompts without answer options, and no overview guess, recall questions or drawings for P003 and P101, which 3.5 asks to show a curved arrow | Provisional: written in `lesson.ts` and `content.ts` from the manuscript's own statements; they need the same audit as the manuscript. The options and replies of the quick checks, the one-line gists, the recall answers, the replies to wrong answers, the figure captions and the lines said while results wait are also the screens' own |
| 5.5-F49 | The manuscript's replies to a wrong answer of P105, P106 (one link too few), P006 (31 teeth), P003 and P108 ("yes") gave the answer, or the figure that gives it at a glance | Closed in revision 0.7: each reply now ends before the value (3.5 and the manuscript). For faculty with the rest of the wording |
| 5.5-F50 | The shared run adapter answers no query on an `infeasible` run, which 2.6 requires | `run.ts` asks the model as for a turning run; a candidate for the shared adapter |
| 5.5-F51 | The shared Assessment page gives a question no hint control, and 3.5 asks for a hint on request | Each question of `content.ts` carries a figure key, `hints-` and its ID (P101: its drawing), under which the screens put its two hints, as the finished lessons do |
| 5.5-F52 | The shared Overview prints its paragraphs above the opening guess, and "Why do sprockets with few teeth run rough?" (the driving question of section 1) hints at the answer there (1.3, 3.1) | **Provisional.** The Overview asks "Does the number of teeth on a sprocket make any difference?" instead (changed when the screens were built) |
| 5.5-F53 | **Screens (stage B), choices this file leaves open or that differ from it (3.3, 3.4, 4):** the activities are chosen with three buttons; a sprocket is counted by tapping it or with a button; the hints of a card are opened one at a time; a worked example with the same drive links to its activity; the third activity has no Play | **Provisional, for the owner** |
| 5.5-F54 | The objective titles of 1.2 ("why the chain's speed ripples", "a ripple below a stated figure") and the scope line of the Overview ("a small ripple of its own") answered the Overview's question and its opening guess | LO2 and LO3 reworded in 1.2, `topic.ts` and the manuscript with their meaning kept; the scope line says instead that only the speed found by counting teeth is given for the driven sprocket. For the owner |
| 5.5-F55 | Two things on entry to the Experiment answered a guess: the title "Fewer teeth, rougher drive" (second activity) and the title and instruction of the third activity ("count the teeth") | **Provisional.** The second activity is titled "Choose the number of teeth". The third keeps its title and instruction and asks a different guess, about the links needed when the shafts are 100 mm further apart (80, 92 and 104 links at 400, 500 and 600 mm). 3.3 quotes both |
| 5.5-F56 | **When results appear (3.3, 4 Plot):** the guess stands above the drawing and stays optional. What answers it appears once the learner has guessed or done what it is about: turned the sprocket (first activity), played 9 teeth and one other number (second), tried two distances (third). Until then More gives only the pitch and the driver speed. Until a guess or a whole tooth the speed plot and its table go only as far as the sprocket has been turned, which departs from the three whole teeth of 2.8 and the plot row of 4 | **Provisional** |
| 5.5-F57 | The prediction prompts of 3.2, printed as "Predict first" lines, stood under the sentence that answers them and were then asked again as the quick check | The lines are dropped; the quick check of each block is its prediction |
| 5.5-F58 | **Drawings** (3.1, 3.2, 3.4, 4; the figure briefs of the manuscript). Built at revision 0.8: a sketch of the teeth round every sprocket whose teeth may be counted, with More saying that their shape is not part of the model; FIG2 with the side marked p, the arc over the same pins crossed out, one radius and the half angle; FIG3 with both sprockets drawn again alone, their teeth numbered; FIG4 with the speed trace under it, shown at C5 (C3 shows the two pin drawings alone); FIG5 with the three sprockets above the traces; FIG7 with the pitch and driver speed written and the carrying pin ringed with a level velocity arrow; FIG9 with the pitch, the driver speed and "z₁ = ?", "z₂ = ?". **Still not as the briefs ask:** no straight run of chain (5.5-F47), so FIG1, FIG6, FIG7 and FIG8 show the links on the sprockets only and FIG1 labels no straight part; no drawing of a problem marks the sense of the driven sprocket, which two questions ask for; FIG9 stays two plain circles, since any drawn teeth could be counted | **Provisional.** Captions and text alternatives name only what is drawn |
| 5.5-F59 | **Screen parts** (3.3, 3.5, 3.7, 4). Built at revision 0.8: the "explored" state of the task contract of 3.3 (A001 one whole tooth; A002 a whole tooth at two tooth numbers; A003 both counts and a distance), said under the activity and marked on its button, cleared by Reset this and not stored; the strip of 4 (chain speed now, greatest, least, ripple and the pin's place; in A003 the tooth counts, driven speed and links), where greatest, least and ripple wait as the whole trace (A001) or the comparison (A002) does (5.5-F56); the change of tooth number named beside the kept trace, its ripples waiting likewise; the manuscript's "What to do" steps under More, reworded so that each can be carried out from the screen as it stands; also under More the equations of 2.4 by activity, the approximation of the ripple and why the mean speed rises (3.3), the driven speed from the teeth beside the one from the diameters (4), and the touching distance and pitches with the note that real teeth need more room (2.5, 5.5-F23). **Left:** no question navigator and no "one question at a time" (the page lists all eight); the Overview lists the formal objectives, not separate plain outcomes; the next topic is named, not linked, and its status is not shown; the back links of 3.7 are named in the text, not linked, because the shared Recap takes no link; no saved observation, JSON or CSV export, print record, printable sheet or import. The run adapter `run.ts` and the export tables of `view.ts` are used by tests only and are kept for the export of 4.1 | **Provisional, for the owner.** The export and notebook stay open for every new topic |
| 5.5-F60 | Some printed figures are plain arithmetic on givens and model values, not model outputs: in `content.ts` the parts of the length formula and of the centre distance (62.992, 11.17, 0.355, 64.5, 89.37, 63.80), half angles and sines, turns a second and the known slips; in `lesson.ts` the half angle, the circumference, 17 pitches, the touching case and the nearest even number; in `view.ts` the speed the diameters would give | The content tests compare each with `draft/fixtures.json`; whether a model field is wanted (A3) is for the owner. The teeth of a slower driven sprocket, which two answers ask for, are now a model function (`drivenTeethFor`) |
| 5.5-F61 | 2.8 replaces Play by Step under reduced motion and lets the arrow keys do what Step does | Under reduced motion the Play button reads "Step a whole tooth" and moves one tooth; with the drawing in focus the right arrow key moves one tenth of a tooth, in the first two activities. **Provisional** |
| 5.5-F62 | FA4 (3.3) asks for no numbers on entry, while the third activity asks for the driven speed and nothing said the driver's speed | The third activity states the driver's speed and the pitch under its instruction; the first two give them in More only. **Provisional** |
| 5.5-F63 | Choices of the written sections: the practice problems are shown in the order P004, P003, P006, so that each stands beside the worked example of its method (3.4); cards are "Worked example" and "Practice"; the notes on checking stand above the heading; the box for ripples a second has no unit after its label; the sum of P002 prints 2C/p to three decimals so that it gives 90.85 as printed | **Provisional** |

**Left undecided for the interface wave (revision 0.5).** The model gives numbers, not the sentences of the valid states, which are the interface's to write from 2.6. Revision 0.6 adds the output that names the carrying pin (5.5-F46). `drivenPinOffsetsM` follows its formula of 2.5 for either sense of the driver (one pin at the top), and a driver at rest is drawn as a counter-clockwise one. A cursor stepped by adding tenths of a tooth can pass 2π by rounding and is then refused: compute it from the step number and cap it at 2π. The answer rule of 3.6, the number formats of 2.5 and the F05 comparison are not in the model.

Requests from other specifications (revision 0.3). Every `topics/*/SSOT.md` and `chapters/*/MASTER_PLAN.md` was searched for "F08"; the hits in M02 and M04 are their own fixture IDs.

| Source file and section | Request or statement | Adopted? | Reason, or where |
|---|---|---|---|
| F05 SSOT 2.7 (offer table, F08 row) and 5.5-F10 | The open-belt length on the pitch circles; "not an edge until F08's specification asks for it" | Adopted | 2.7 states the request in F05's own output names, with the centre distance and tangent points added. It stays a candidate |
| F05 SSOT revision 0.3 (`claude/phase-b-friction`, `abe009b`) 2.7 and 5.5-F19 | The entry `beltGeometry`; F08 needs both directions, its domain goes beyond F05's learner inputs, and no belt fits for some chains F08 accepts | Adopted (revision 0.4) | 2.7; 5.5-F35 |
| F05 SSOT 1.3 and 2.7 | "A chain drive (F08) is a belt with teeth"; F05 does not own chains | Agreed, nothing to change | 1.3 transfer goal; 2.7 |
| F05 SSOT 5.5-F7 | For G01's owner: name F05 and F08 as learning dependents | Not this file's action | Addressed to G01 |
| F06 SSOT 1.2, 1.3, 3.7, 2.7 | Chains are excluded from F06; "a chain gives up friction and grips with teeth"; F06 links to F08 as a next topic; F08 asks nothing of F06 | Agreed, nothing to change | 1.3; no F06 edge |
| F07 SSOT 3.7 and 5.5 | Next-topic link to F08 with the sentence "A chain gives up friction altogether and grips with teeth"; no request | Adopted as wording | The manuscript's Overview opens with the same idea |
| CH05 plan 6.8, 7.2 (G-1, G-2), FB6, FM1, FE2 | The topic as planned | Followed, with the differences of this section | 5.5-F1 to F14 |
| CH05 plan 7.1 | A chain drive on a conveyor as a candidate Plant visit scene | Not adopted | No Plant visit for now (FN2, FD-3) |
| CH05 plan 8.1 (FW-9, FW-10), 8.2 | The specification with the radius corrected; then the manuscript and fixtures with every number traced | Done as drafts | 1.4; section 3; 6 |

## 6. Implementation and readiness

**Phase B drafted on the owner's instruction of 24 December 2026 ("resume the task and finish fully")**, given when the owner had been told that Phase B waited on their acceptance of the specifications. It is the owner's go-ahead for Phase B only: it is not an item-by-item scope review, a source check or a faculty approval, and T0 and every gate below stay BLOCKED. Done under it: `draft/content.md`, `draft/fixtures.json` and the reference programs that check them.

What exists (revision 0.8), all of it an unreviewed draft for preview builds: the manifest `topic.ts` (2d-only, one surface, no Plant visit), `model.ts`, `run.ts`, `view.ts`, `content.ts`, `lesson.ts`, the screens `Lab.tsx`, `TryChain.tsx`, `Figures.tsx`, `Rig.tsx`, `labCase.ts` and `lab.css`, model, run, view, content and drawing tests and two browser specifications in `tests/`. The figures are drawn in code; `assets/` holds no drawing. The shared pieces used are the lesson, solved-problem and assessment pages, the line plot with its table and the stage scale; the sprocket and chain drawing is topic-local. No dependency is added. The topic is in no production build (its route shows the placeholder); it has a page only in a preview build that admits it. G01's approval as a prerequisite, a decision on the F05 edge and the master Q3/Q4 queue (F08 comes in the later wave with F07, plan 8.3) are still to come.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file and its manuscript are drafts, unreviewed; G01 and F05 are unreviewed drafts. The numbers were computed by independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4); FF-1, FF-2, FF-3, FF-4, FF-5, FF-8, FF-15; every `[Memory]` statement |
| Upstream edges | BLOCKED | G01 learning prerequisite not approved (FD-7 open); F05 display-only edge a candidate against F05's unapproved draft, revision 0.3 (5.5-F24, F35) |
| Scientific and content tests | BLOCKED | The draft model (5.2), run, view, content and drawing tests exist and pass locally on 28 December 2026; no independent review of them; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Local Chromium only, on a preview build with a temporary review admission: see the change log for revision 0.7. Firefox, WebKit, a touch device, a screen reader and a learner have not tried it |
| Performance/security/export | BLOCKED | Not executed; the export is not built (5.5-F59) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |

Record of this revision: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f08`, cut from `claude/content-f03` at `d5e1ea1` (the Friction chapter plan and the F01, F02 and F03 drafts; no file of theirs is changed on this branch), master revision 0.11; the G01 draft was read from `integration/wave1-2026-12-22` at `fff0290` without checking it out. No reviewer, lock, CI run, artifact or URL exists for topic F08. Revision 0.3 was written on branch `claude/phase-b-balancing` (cut from `integration/wave1-2026-12-22` at `eed47aa`), 24 December 2026, and revision 0.4 on the same branch after an independent audit of `e504a1d`, the same day.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown | Change the path in the header, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; one preset (3.4 lab links) | Rewrite 3.3 for Guided and Explore modes, add an Explore panel to 4, and give P003 to P006 lab links |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1, FS4, FS5 (convention `F-xy-ccw-v1`, senses in words), FL1 symbols (p as "pitch p", v, z, n, ω; R and C as the plan's section 6.8), FL2 plain words, FB6, FE1 to FE3, FA1, FA4, FM2, FM4 rounding | 2.1, 2.4 to 2.6, every answer of 3.4 and 3.5 | Change the symbols in 2 and 3 and re-run the script |
| FD-7 G01 edge | A learning prerequisite only; F08 imports no G01 model | 1.1, 2.7, 4.1 `upstream`, 6 | A code edge would need a G01 function for the signed ratio; F08's ratio comes from counting teeth, so none is proposed |
| FD-8 F08 written with the first six | Write it now | This revision | None needed |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on, here through the F03 branch (`claude/content-f03` at `d5e1ea1`) | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-11 Starter radius | Correct it when this file is rewritten | 1.4, F0 | None needed |
| FD-13 Records outside the topic | Status entries about this family say "topic F08" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-5, FD-6 and FD-12 are not used by F08 (they concern F07, F02 and g; F08 uses no g).

Working decisions of this file where the plan has no recommendation, or where it differs (each needs the owner, and the neighbouring owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | Scope as the plan: the driver's polygonal action with a strand kept parallel to itself, the mean ratio, the pitch circle, and the chain length by the short formula; the driven sprocket's own ripple, the true strand geometry, chain types, loads and wear out (FF-8) | 1.2, 2.1, 2.7 | Add a driven-side model with a span length and a phase input (2.2), its states and cases |
| WD-2 | The model's lowest tooth count is 7 (the plan's table starts there; the ripple is 9.90 %, f08:L40); whole counts from 1 to 6 give the named state `too-few-teeth`, `unsupported` (5.5-F9) | 2.2, 2.6, F20 | Change the constant and re-run; or make 1 to 6 `invalid-input` |
| WD-3 | The least tooth count for a ripple below a figure is a model output (5), with its input `rippleTargetShare` (5.5-F10) | 2.2, 2.5, P005, P006, P105, F11, F12, F16 | Drop the input and teach (5) as a hand method only |
| WD-4 | F05 as a candidate, optional, display-only edge (its entry `beltGeometry`) for the belt-on-pitch-circles comparison and for drawing A003's straight runs; without it both are omitted (5.5-F2) | 2.7, 3.3 A003 More, 4 Diagram, 4.1 `upstream` | Drop the comparison for good, or let F08 own the tangent geometry (two owners, master P2) |
| WD-5 | Play only in A001 and A002 (the driver alone), slowed 100 times; A003 is still (5.5-F12) | 2.8, 3.3, 4 | Animate A003 once a driven-side model exists |
| WD-6 | Rounding rules added to FM4: pitches to two decimals; a rise and fall below 10 mm to 0.01 mm; a ripple rate to 0.1 per second; a whole-pitch chain length to 0.1 mm, exact (5.5-F3, F4) | 2.5, every answer of 3.4 and 3.5 | Use whatever the chapter SSOT gives |
| WD-7 | The odd number of links is `valid` with the diagnostic `f08.odd-links`, not a refusal, since a cranked link makes it possible `[Memory]` | 2.6, F27 | Make it `unsupported` |
| WD-8 | Chain speeds are shown on a plot as a share of the greatest speed, axis 90 % to 100 %, and the strand's height on a ×20 gauge (5.5-F6, F8) | 2.8, 3.3, 4 | Use a plot in m/s with a fixed range per activity |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new cases P005 and P006, the speed scale and the gauge (5.5-F22).

## Change log

**Revision 0.8 (29 December 2026), runtime wave 3:** the specified drawings and screen parts that 5.5 recorded as not built, as 5.5-F58 and F59 now say: sketched teeth, the marked pitch, numbered teeth, the trace and the three sprockets in the lesson figures, the givens on two worked examples, the explored state, the strip, the named change, and the steps, equations and notes of More. No straight run of chain; no model, equation, input domain, tolerance, fixture value or answer changed (`draft/fixtures.json` changes only in its revision number). Manuscript `F08-content-0.3`. Preview-only draft; not a review or an approval; T0 and every gate stay BLOCKED.

**Revision 0.7 (28 December 2026), runtime stage B and audit repair:** the screens (`Lab.tsx`, the Experiment, the drawings) and their drawing and browser tests, then the repairs of an independent audit of them: no straight run of chain is drawn; no problem drawing marks the driven sprocket's sense or lets unknown teeth be counted; results in the Experiment wait for the guess or for the action it is about; LO2, LO3, the scope line, the second activity's title and the third activity's guess are reworded; replies end before the value; findings F54 to F63. The function `drivenTeethFor` is added to the model; no equation, input domain, tolerance, fixture case or answer changed (`draft/fixtures.json` changes only in its revision number). Preview-only draft; not a review or an approval; T0 and every gate stay BLOCKED. Checked on 28 December 2026 in local Chromium only, on a preview build with a temporary review admission: the two browser specifications, the accessibility sweep and the internal-name sweep passed.

**Revision 0.6 (24 December 2026), runtime stage A:** `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests, preview-only drafts with no page yet. Added: the query output `carryingPinIndex` (2.5), findings F46 to F51, and a `written` block of working numbers appended to `draft/fixtures.json` by `reference/make_fixtures.py`. On review of the unfinished stage A files: the run adapter records the empty solver configuration of 2.2; the export tables of 4.1 are built in `view.ts`; the arc slip of P006 is also given for sprocket B (3.4); finding F51. No equation, input domain, tolerance or answer changed, and no existing fixture value. Not a review or an approval; T0 and every gate stay BLOCKED.

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.8, with G01's draft (another session's) as the source of the signed speed ratio and F07's draft as the pattern, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("sprocket and scoped polygonal action"), prerequisite G01, its core equations (pitch radius p/(2 sin(π/z)); ideal mean ratio inverse to the teeth), its critical boundaries (no belt slip rule; engagement and phase assumptions stated, the driven-side phase left out), 2d-only, and its hand-check as fixture F08-F0, executed, with the pitch radius corrected to 0.040592 m to six decimals. New: three objectives with mapping; signed derivation of the pitch circle, the mean ratio, the polygonal action, the strand displacement and the least tooth count; the chain length in whole links and the centre distance; the named states too few teeth, sprockets overlap, chain too short and odd links; input, output and state tables with ranges and sentences; ownership and consumption, with a candidate F05 display edge; sampling and Play policy; six-section design; three activities with task contracts; six worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 34 fixtures; findings against the plan and the G01 draft; working decisions. Added `reference/f08_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's go-ahead of that day. **Adopted:** F05's offer of the belt comparison, now stated in F05's output names with the centre distance for a belt length added (2.7); F07's one-line idea for the link to this topic (manuscript Overview). **Corrected:** statements that F05 has no specification and that G01 is not on this branch (header, 1.1, 2.7, 5.5-F2, F24, F25, 6); tie rules at a handover, at touching centres and in the least tooth count (5.5-F26); the symbol n and the factor of 60 (F27); G01's name for the ratio (F28); two loose statements in 1.3 (F29); the missing driven-pin output (F30); the answer tolerance of the rise and fall (F31); the reduced-motion completion of A002 and "counts aloud" in A003. **Refused:** the chapter plan's conveyor Plant scene (FD-3); no other request of a sibling was refused. **Not changed, recorded:** P105 against the A002 ripple table (F32). Added `draft/content.md` (`F08-content-0.1`), `draft/fixtures.json`, `reference/f08_extra.py` and its output, `reference/make_fixtures.py`, `reference/check_content.py`. T0 and every gate stay BLOCKED; nothing is approved.

**Revision 0.4 (24 December 2026), draft, audit repair:** after an independent audit of revision 0.3 (`e504a1d`). **Error corrected:** pitch-circle diameters are marked with atol 0.06 mm and rtol 0, because the old length rule accepted the pitch taken along the arc (5.5-F34). Corrected or added: the F05 edge as `beltGeometry` of F05 revision 0.3, with the inverse direction and the belt that cannot be fitted (2.7); answer boxes, units and choices for every practice case and item; the units of the answer rule stated (3.6) and a unit for every fixture value; the too-short chain taught and practised; the reason for rounding up, for faculty to confirm (F37); the three parts of K and the turning round of the formula; the ripple rate in P001 and P004; the carrying pin's angle stated without assuming the drawn layout; the terms polygonal or chordal action, strand and speed variation; figures FIG6 to FIG9; a product in P003 that did not give its printed result (50.27 × 0.06391 is 3.213; now 50.265 × 0.063908); P104's options to similar length; diameters of P001 to one decimal; the content mapping of LO2 and LO3 (1.2 against 5.3); outputs `leastTeethBound` and `touchingCentreDistanceM`; F08-F26's citation. Content version `F08-content-0.2`. Reference outputs: lines appended only. **Not done:** an estimated effort (F40). No owner or faculty decision was taken; T0 and every gate stay BLOCKED.

**Revision 0.5 (24 December 2026):** draft model and model test (`model.ts`, `tests/model.test.ts`), with the draft manifest `topic.ts` and an empty `Lab.tsx`; the topic is in no build. 2.6: `f08.unsupported-snapshot`; the empty length quantities of a chain that is too short; queries on `infeasible` and `invalid-input` runs and the sentence of `f08.no-drive`; the wider `f08.not-valid` row; the words of the range sentence. 5.2, 5.5 (F41 to F45 and the open interface points) and 6 updated. `draft/fixtures.json` regenerated by `reference/make_fixtures.py` with only its revision field changed. The learner manuscript (`F08-content-0.2`, written against revision 0.4) and the reference outputs are unchanged. No equation, domain, tolerance or answer changed. Not a review or an approval; T0 and every gate stay BLOCKED.
