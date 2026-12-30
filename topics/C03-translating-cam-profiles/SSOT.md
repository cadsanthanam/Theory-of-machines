# C03 — Translating cam profiles

Revision 0.8 | 30 December 2026 | Status: **draft (Phase B of `docs/PARALLEL_AUTHORING.md` drafted: lesson manuscript `draft/content.md` and fixture data `draft/fixtures.json`; not reviewed, not approved; this file by itself authorises no code, and the preview-only draft model of section 8 was written on the owner's instruction of 24 December 2026)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) | Chapter: no chapter SSOT exists for the Cams family; the companion is `chapters/CH04-cams/MASTER_PLAN.md` draft 1.0 (22 December 2026, non-normative) | Upstream: `topics/C01-cam-follower-basics/SSOT.md` revision 0.2 (draft), `topics/C02-follower-motion-laws/SSOT.md` revision 0.2 (draft) | Baseline of revision 0.3: branch `claude/phase-b-cams` cut from `integration/wave1-2026-12-22` at `eed47aa`. Baseline of revision 0.2: branch `claude/content-c03` cut from `claude/content-c02-2b7d6f` at `d07ac18` | Reviewer: pending

Sole topic SSOT for C03. It replaces the starter (revision 0.1-authoring, which cited master v0.9). Master rules are referred to by ID (P, A, L, U, S, E, D, Q) and are not copied. Chapter-plan rules (CN, CC, CF, CP, CG, CM, CV), owner decisions (CD) and faculty items (FC) are those of `chapters/CH04-cams/MASTER_PLAN.md`; they are proposals until a chapter SSOT is written (plan step CB-2), and the ones this file relies on are listed in section 7. C01's and C02's rules and IDs are those of their SSOTs, revision 0.2.

Evidence tags, as in the chapter plan: `[Derived]` computed by a reference script that shares no code with the application; `[Memory]` recalled from standard Theory of Machines teaching with no book open, a **proposal that needs faculty review** (FC-10); `[New]` proposed here, in no source. Every number in this file is `[Derived]` unless tagged, and each one cites its line in one of two outputs:

- **ch04 Lnn**: line nn of `chapters/CH04-cams/reference/ch04_reference_output.txt` (the chapter run).
- **c03 Lnn**: line nn of `topics/C03-translating-cam-profiles/reference/c03_reference_output.txt` (this topic's run, `c03_reference.py`, added because the chapter output prints four to six figures and holds only four of this topic's eight cases; it also confirms that the 249 chapter values it checks print the same digits, c03 L317).

No lecture notes or textbook were available; source intake (T0) is **BLOCKED** (1.5). Sentences in quotation marks in sections 2.8, 3 and 4 are draft `[New]` learner wording; faculty may change every one.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | C03 Translating cam profiles; family Cams (proposed Chapter 4, CD-1); third topic of the family |
| Prerequisites | C01 Cam/follower basics and C02 Follower motion laws (the starter's proposal, kept; plan CM1). No other edge is proposed |
| Model-owner dependencies | **C02** (computed): the program model `c02-motion-program`; C03 queries s, s′ = ds/dθ and s″ = d²s/dθ² at a cam angle (C02 SSOT 2.4, 2.10 item 2) and re-derives no law. **C01** (vocabulary and definitions only, as prose): trace point, base circle, prime circle, pitch curve, cam profile, Rp = Rb + Rr, the cam frame (C01 SSOT 2.2, 2.9 item 3). No C01 function is imported. C03 owns the items of 2.10; the consumers named there are candidates, not frozen edges |
| Required prior skills | Turning a point about the origin by an angle; the tangent and the normal of a curve, met in C01 as "the line through the two centres"; arctangent; C02's s, s′ and s″ |
| Duration | 45 minutes of study `[New]`: a planning estimate that has not been measured, not the approved duration of the title bar (master U2); for the owner to confirm or replace (C03-T6) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Difficulty | Intermediate |
| Stable IDs | Concepts blocks C03-C1 to C03-C7 (local subsection IDs, master U1); construction steps C03-K1 to C03-K6; activities C03-A001 to C03-A003; solved problems C03-P001 to C03-P009; assessment items C03-P101 to C03-P108; fixtures C03-F0 to C03-F41; findings C03-R1 to C03-R16; reconciliation rows C03-Q1 to C03-Q4 (5.5). Lesson blocks of `draft/content.md` carry these IDs, plus C03-OV, C03-SC, C03-EX and C03-RC. The chapter plan's case names are kept as aliases (3.4) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment items | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Build the pitch curve of an in-line or offset translating follower by holding the cam still, carrying the follower round against the rotation and stepping off the displacement at each station, and give a station point's distance from the cam centre | C03-C1, C03-C2, C03-C3 | C03-A001 | C03-P001, C03-P005 (worked); C03-P004, C03-P003 (practice) | C03-P101, C03-P102 | C03-F0, C03-F1, C03-F9 to C03-F12, C03-F21, C03-F22, C03-F30, C03-F37 |
| LO2 | Get the cam from the pitch curve: the pitch curve itself for a knife edge, the curve touching every roller circle for a roller, the curve touching every face line for a flat face; and calculate where the cam touches a roller | C03-C4 | C03-A002 | C03-P001, C03-P002 (worked); C03-P003, C03-P006 (practice) | C03-P103, C03-P104 | C03-F1, C03-F3, C03-F5, C03-F6, C03-F8, C03-F23, C03-F24, C03-F29, C03-F36 |
| LO3 | Calculate the pressure angle of a knife-edge or roller follower at a stated cam angle, in line or offset; read where it is largest; say what moving the follower line does to each stroke | C03-C5 | C03-A003 | C03-P001, C03-P005 (worked); C03-P003, C03-P004 (practice) | C03-P105, C03-P106 | C03-F2, C03-F4, C03-F9 to C03-F12, C03-F25, C03-F26, C03-F31, C03-F32 |
| LO4 | For a flat face, find how far the touching point moves to each side of the follower's line and the least face width; and decide from Rb + s + s″ whether a flat face can follow the cam at all | C03-C6 | C03-A002 (More) | C03-P002, C03-P007 (worked); C03-P006, C03-P008 (practice) | C03-P107, C03-P108 | C03-F6, C03-F7, C03-F8, C03-F13 to C03-F20, C03-F27, C03-F28, C03-F33 |

Each objective has learning content, an Experiment activity, a worked and a practice case and two unseen assessment items (master L1, L2). LO1 is a graded learner construction (master L3; 3.7); LO2 has an unmarked construction in the Experiment and a curve-choice item.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | A cam that lifts a pusher on a packaging line is cut from a drawing of its profile; the same motion needs a different profile for a roller, a flat face or a pointed follower `[Memory]` (faculty item FC-10) |
| Driving question | "The follower must rise, wait, come back and wait. What shape of cam does that, and why does the same motion need three different cams for a knife edge, a roller and a flat face?" (plan 6.3 heading 2) |
| Answer the topic reaches | "Hold the cam still and carry the follower round it the other way. The path of the trace point is the pitch curve. A knife edge rides on that curve itself. A roller needs the curve that touches every roller circle, 10 mm inside the pitch curve along its normal. A flat face needs the curve that touches every position of the face, and on the chapter cam its touching point wanders 15 mm to one side and 20 mm to the other." (c03 L12 to L23, L28, L49) |
| Transfer goal | C05 tests these cams: it takes C03's pitch curve, pressure angle and flat-face radius and asks whether the cam can work and how to change it (2.10). C04 repeats the inversion for a swinging follower with its own geometry |
| Weak-learner scaffolds | One program (the chapter cam, CD-5) in every activity and in the first worked cases; the held-cam view shown once before any construction (plan principle 3, CF4); stations every 30° with their numbers; one dot ties the cam and the displacement diagram (CF3); the four curves in four line styles with names (CF2); equal scales and a scale bar (CF1); the learner places points and the application draws only what it says it draws (CG2); progressive hints in Solved problems; free retry in Assessment |

Likely misconceptions (draft, `[Memory]`; plan 6.3 heading 4, with (f) and (g) added `[New]`):

| ID | Misconception | Where it is corrected |
|---|---|---|
| (a) | The cam for a roller is the pitch curve moved in by the roller radius along each radius (it is moved in along the normal) | C03-C4, C03-A002, C03-P001 step 7, C03-P103, C03-P104 |
| (b) | The stations go round the cam in the direction it turns | C03-C2, C03-A001, C03-P101 |
| (c) | The pressure angle belongs to the cam alone; another follower line gives the same angle | C03-C5, C03-A003, C03-P005, C03-P106 |
| (d) | A flat face always touches the cam on the follower's centre line | C03-C6, C03-A002, C03-P002, C03-P107 |
| (e) | Moving the follower line off centre is always an improvement (it helps one stroke and hurts the other, and past a point more offset stops helping even the first) | C03-C5, C03-A003, C03-P005, C03-P106 |
| (f) | Any displacement diagram can be drawn as a cam for any follower (a flat face on too small a base circle needs a curve that turns back on itself) `[New]` | C03-C6, C03-A002 More, C03-P007, C03-P008, C03-P108 |
| (g) | With an offset follower each station point is stepped off along a radius of the cam (it is stepped off along the follower's line, which touches the offset circle) `[New]` | C03-C3, C03-P005, C03-P102 |

### 1.4 Scope and exclusions

In scope: the inversion (hold the cam, carry the follower); the pitch curve of a translating follower, in line or offset; the cam profile for a knife edge, a roller and a flat face at right angles to its line of travel; the pressure angle of a knife edge or roller and its largest value on each stroke; the flat face's touching point, its movement to each side and the least face width; the flat face's profile radius Rb + s + s″ and the named state "the cam turns back on itself", for a flat face and for a roller; the learner-built construction of the pitch curve and its profile (3.7). Any program of C02 is accepted (any of the five laws), except that a law whose velocity jumps (uniform velocity) is used with a knife edge only (2.6, finding C03-R8).

Excluded, and why:

| Excluded | Why | Where it is taught |
|---|---|---|
| Radius of curvature of the pitch curve as a **taught** quantity (from revision 0.3 the model exports it for C05, 2.7, but C03 shows it on no screen), undercutting as a design test, the smallest base circle, roller or offset that meets a limit, a pressure-angle limit line | One owner per equation set (plan CM1, CD-10) | C05 |
| Swinging (oscillating) followers | Different geometry (plan CC4) | C04 |
| A flat face set at an angle to its line of travel; a curved (mushroom) face | Not in the catalogue's C03 row; would add a second envelope family `[New]` | Not planned |
| A cam turning clockwise | CC2: one direction in every preset; the clockwise what-if is C04's | C04 (what-if only) |
| Roller or flat face on a law whose velocity jumps (corners in the pitch curve) | The envelope formulas do not hold at a corner; at the end of a uniform-velocity rise a flat face cannot follow at all (finding C03-R8) | Not planned; C05 may take it up |
| Forces, springs, contact stress, wear, the follower leaving the cam | Geometry only; contact is assumed (CC8) | Not in the Cams family |
| Cutting the cam (tool paths, cutter radius) `[Memory]` | Manufacturing, not in the catalogue | Not planned |

### 1.5 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every problem and item in this file uses new numbers; each answer is `[Derived]` and classified **replaced** (there is no source answer to retain or correct) |

T0 stays BLOCKED until faculty supply the lecture notes (the "N" source of `TOPICS.md`; plan FC-5). No external reference was opened. Nothing restricted is in this repository (AGENTS.md rule 5). If the notes hold problems like those of 3.4, the disposition changes row by row and the numbers are re-run through the reference scripts.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | `c03-translating-cam`, version 0.1.0-draft, owner C03, **exact** (closed form at every cam angle; the only bounded iterations are the peak and interval searches of 2.9). Kind `swept` (master S2): one run per case, queried at the cam angle θ. Convention ID `C-xy-ccw-v1` (plan CC1 to CC3; CD-3) |
| Geometry | Cam centre O at the origin; the follower slides on the vertical line x = e above the cam; knife edge, roller of radius Rr, or flat face at right angles to its line of travel (2.2) |
| Assumptions | Rigid, ideal parts; the follower stays in contact (CC8); the cam turns counter-clockwise (CC2); the motion is the C02 program, queried for s, s′, s″, which do not depend on speed (C02 SSOT 2.2); no force, mass, spring, friction or wear |
| Inputs | 2.6 |
| Equations | Derivation 2.3 to 2.5; outputs 2.7 |
| Method | Closed form at each cam angle; largest pressure angle and turn-back intervals by bounded root finding on the closed form (2.9) |
| Boundary | 2.8 |
| Sampling | 2.9 |
| Verification | Two reference runs: the chapter run (ch04: closed form against differences, a drop test and a numeric normal) and this topic's run (c03: closed form A against position-only geometry B1 and a drop test B2 on the finished cam). Model tolerance in 2.9. Fixtures in 5.1 |

### 2.2 Frame, signs and units

- **Ground frame.** O at the origin; x to the right, y up; angles counter-clockwise positive (master S1; CC1). SI inside the model (m, rad); mm and degrees on screen.
- **Cam angle θ.** The angle the cam has turned counter-clockwise from the start of the rise (CC2); 0 and 2π are the same position (C02 SSOT 2.2).
- **Follower line.** x = e. e = 0 is **in line**; e > 0 is a line to the **right** of O; e < 0 to the left (CC3). Learner wording always names the side in words.
- **Prime radius.** Rp = Rb + Rr for a roller, Rp = Rb for a knife edge (C01 SSOT 2.9 item 3). For a flat face the trace point is the point of the face on the follower's line (C01 SSOT 2.2) and it sits Rb above O at zero lift.
- **Start height.** d = √(Rp² − e²) for a knife edge or roller (the height of the trace point above O at zero lift, CC3); d = Rb for a flat face. Requires |e| < Rp for a knife edge or roller.
- **Displacement.** s, s′, s″ from C02 at θ (lengths in m; s′ in m per radian; s″ in m per radian²). s is measured up from the lowest position.
- **Cam frame.** Points fixed to the cam, in the cam's own axes, which coincide with the ground axes at θ = 0 (C01 SSOT 2.2). A ground point P at cam angle θ is, in the cam frame, P turned **clockwise** through θ:

  R(−θ)(x, y) = (x cos θ + y sin θ, −x sin θ + y cos θ). (1)

  So the station for cam angle θ lies at θ measured **clockwise** from the start line (the cam frame's +y axis): the stations are stepped off against the rotation (CC2; misconception b).
- **Pressure angle φ.** The angle from the follower's line of travel (+y) to the line along which the cam pushes (the common normal at the touching point), counter-clockwise positive. φ > 0: the push leans to the left; φ < 0: to the right. The learner is shown the size |φ| and the side in words; the sign convention is `[New]` (finding C03-R11).
- **Travel rate σ.** The rate at which the touching point moves along the cam, per radian of cam turn, signed positive when it moves the same way as the trace point moves along the pitch curve (m per radian). σ < 0 means the drawn cam has turned back on itself (2.5).

### 2.3 The pitch curve by inversion

Holding the cam still and carrying the follower round it the other way is a change of viewpoint, not a new motion `[Memory]`: every point is turned by −θ, so the follower appears to go round clockwise while the cam stays put. In the ground frame the trace point is

  T(θ) = (e, d + s). (2)

The pitch curve is the path of T in the cam frame: P(θ) = R(−θ) T(θ) by (1). In line (e = 0): P = (Rp + s)(sin θ, cos θ), the point at distance Rp + s from O on the station line drawn θ clockwise from the start line. Offset: the follower's line, carried round, always touches the **offset circle** of radius |e| about O; at the station for θ it touches it at R(−θ)(e, 0), meets the prime circle a distance d along itself from there, and T is a further s along it (c03 L79). This is the construction of 3.7.

**Tangent.** Differentiating P = R(−θ)T, with dR(−θ)/dθ = −R(−θ)J, where J turns a vector a quarter turn counter-clockwise (J(x, y) = (−y, x)):

  dP/dθ = R(−θ)(T′ − JT), T′ = (0, s′), JT = (−(d + s), e), so dP/dθ = R(−θ)V with V = (d + s, s′ − e). (3)

V is the pitch curve's tangent written in ground axes. |V| = √((d + s)² + (s′ − e)²) > 0 always, because d + s > 0: the pitch curve has no corner unless s′ jumps (C02 SSOT 2.5, `velocity-step`).

**Normal.** The unit normal pointing away from the cam, in ground axes, is V turned a quarter turn counter-clockwise: n = JV/|V| = (e − s′, d + s)/|V| (plan 6.3 heading 5).

### 2.4 Pressure angle

For a knife edge or roller the cam pushes along the normal n. Its angle from +y, counter-clockwise, is the angle whose tangent is −n_x/n_y:

  tan φ = (s′ − e)/(d + s), φ = atan2(s′ − e, d + s). (4)

In line, tan φ = s′/(Rp + s): the starter's formula (agrees with the numeric normal to 4.5e-11 rad, ch04 L10). φ is also the direction of V from the +x axis, so dφ/dθ is the rate at which the tangent turns, which (6) uses. Consequences `[Derived]`:

- **On a dwell** s′ = 0 and φ = atan(−e/(d + s)): zero in line; with an offset it is not zero, −7.18° on the low dwell and −4.79° on the high dwell for 5 mm to the right on the chapter cam (c03 L61, L269).
- **Offset.** On a rise (s′ > 0) a line to the right (e > 0) reduces s′ − e and so the size of φ, until e passes s′ at the start of the stroke, where the dwell value takes over; on a return (s′ < 0) it increases |s′ − e|. On the chapter cam: in line 17.0° and 22.2°; 5 mm right 11.5° and 27.3°; 10 mm right 14.5° (the dwell value at the start of the rise) and 32.5° (c03 L58 to L62; ch04 L151 to L155). Offset helps one stroke and hurts the other; past a point more offset stops helping even the first, because the push already leans by atan(e/d) on the dwell before the rise (misconception e; finding C03-R10).
- **Largest value on a stroke.** At an interior extreme dφ/dθ = 0, that is (d + s)s″ − (s′ − e)s′ = 0; otherwise at a stroke end or at the inner join of uniform acceleration and retardation (where s″ jumps and |φ| has a corner, c03 L98: 17.6° at exactly 75°). The model takes the largest |φ| over those candidates (2.9).
- **A knife edge on a law whose velocity jumps**: φ jumps with s′, from 0° to 38.5° at the start of a uniform-velocity rise and from 19.5° to 0° at its end (c03 L116, L117; ch04 L190).
- **Flat face**: the face is at right angles to the line of travel and the push is along its normal, so φ = 0 at every cam angle (plan 6.3 heading 5).

### 2.5 The cam profile for each follower, and when it turns back

**Knife edge.** The tip is the trace point; the cam is the pitch curve with Rp = Rb. Its travel rate is σ = |V| > 0 everywhere: a knife-edge cam never turns back.

**Roller.** The roller circle of radius Rr centred on T touches the cam at the point of the circle on the normal, toward the cam:

  C_g = T − Rr n (ground frame), profile point C = R(−θ)C_g. (5)

It is **not** the point Rr straight in along the radius OT: at 30° on the chapter cam the cam is 9.62 mm inside the trace point measured from O, not 10 mm (c03 L28; misconception a). Differentiating (5) in the same way as (3), and using that n = JV/|V| turns at the rate dφ/dθ, the touching point moves along the pitch curve's tangent at the rate

  σ_roller = |V| + Rr (dφ/dθ − 1), dφ/dθ = ((d + s)s″ − (s′ − e)s′)/|V|². (6)

On a dwell (|V| = d + s = r, dφ/dθ = 0) σ = r − Rr > 0. σ < 0 where the pitch curve bends round more tightly than the roller: there the drawn curve turns back on itself (a loop), and the roller cannot follow it (C05 names this undercutting and owns the test against the pitch curve's curvature; C03 reports only the state, 2.10).

**Flat face.** The face is the line y = Rb + s in the ground frame. In the cam frame it is the line {X : u·X = Rb + s}, u = R(−θ)(0, 1) = (sin θ, cos θ). The cam is the curve that touches every position of the face (its envelope) `[Memory]`. Differentiating u·X = Rb + s with respect to θ, with du/dθ = R(−θ)(1, 0), gives the second condition R(−θ)(1, 0)·X = s′. So in the ground frame the touching point is

  K_g = (s′, Rb + s), profile point K = R(−θ)K_g. (7)

The touching point is s′ to the right of O (s′ − e to the right of the follower's own line): on a rise it is on the right, on a return on the left (misconception d). The offset e does not change the cam or the touching point; it only moves the stem, so the touching point measured from the stem shifts by −e and the face width is unchanged (c03 L53, L54; finding C03-R12). The face must reach from the largest s′ to the most negative s′ over the turn:

  least face width = max s′ − min s′ (both measured from the same line; max s′ ≥ 0 ≥ min s′ because of the dwells). (8)

The touching point moves along the face line at the rate d(s′)/dθ relative to the turning face, and the profile's radius there is the envelope's radius `[Memory]`:

  ρ = σ_flat = Rb + s + s″. (9)

ρ > 0 everywhere: the cam can be made and the face follows it. ρ = 0 at an isolated angle: the cam comes to a sharp point there and can still be followed (boundary). ρ < 0 on an interval: the curve the face needs turns back on itself; a flat face cannot follow it, and a face lowered onto the drawn curve is held off the intended motion (c03 L160, L195, L207, L217; ch04 L339). A flat face can follow only if Rb > max over the turn of −(s + s″); C03 reports this bound as `flatFaceBaseLimit` for the learner's information; designing the cam to it is C05's (2.10). On the chapter cam: least s + s″ = −20.00 mm at the start of the return, so ρ ≥ 10.00 mm with base 30 mm and the base must exceed 20 mm (c03 L50; ch04 L146).

**At a join.** s, s′ are continuous (no law of C03's domain has a velocity jump with a roller or flat face, 2.6); s″ jumps at C02's acceleration-step joins, so σ_roller and ρ jump by finite amounts there. The model returns both one-sided values (C02 SSOT 2.5, CP4); a turn-back interval may start or end at a join (c03 L194). On the chapter cam ρ jumps from 30.0 to 52.5 mm at 0°, 27.5 to 50.0 at 120°, 50.0 to 10.0 at 180° and 70.0 to 30.0 at 270° (c03 L275 to L278; finding C03-R14).

### 2.6 Inputs, controls and valid domain

Snapshot parameters `parametersSI` of `c03-translating-cam` (master S2). Display units in brackets. The model's domain is wider than the learner's fields so that C05 can use the model; the learner fields are a subset.

| Key | Meaning (learner words) | Unit (display) | Model domain | Learner field (More, "Change the cam") | Default (preset) |
|---|---|---|---|---|---|
| `program` | "The motion the follower must make" | C02 `parametersSI` (C02 SSOT 2.6), validated by C02 | C02's domain; `camSpeed` is carried and recorded but no C03 output depends on it (finding C03-R16) | C02's fields (lift, rise and return angles, top dwell, laws) | The chapter program: lift 20 mm; rise 120° SHM, dwell 60°, return 90° SHM, dwell 90°; 200 rev/min |
| `follower` | "The follower's tip" | none | `knife-edge`, `roller`, `flat-face` | three named choices | `roller` |
| `baseRadius` Rb | "Radius of the base circle" | m (mm) | 0.005 to 0.200 m inclusive | whole mm, 10 to 60 | 0.030 m |
| `rollerRadius` Rr | "Radius of the roller" | m (mm) | 0.001 to 0.100 m inclusive; present only when `follower` is `roller` | whole mm, 2 to 20 | 0.010 m |
| `offset` e | "How far the follower's line is from the cam centre, and on which side" | m (mm) | −0.100 to +0.100 m; for a knife edge or roller also |e| < Rp | whole mm, −15 to +15, shown as "5 mm to the left", "in line", "5 mm to the right" | 0 |
| θ (query coordinate) | Cam angle | rad (°) | 0 ≤ θ ≤ 2π (C02 SSOT 2.6) | 1° by drag, 5° by arrow keys, 30° (one station) by Page Up and Page Down; steps stop on joins | 0 |

Cross-field rules: |e| < Rp for a knife edge or roller (`offset-too-large`); `rollerRadius` present if and only if the follower is a roller (`missing-key`, `unknown-key`); a roller or flat face with a program that uses `uniform-velocity` on either stroke is **unsupported** in this model version (`velocity-step-needs-knife-edge`, finding C03-R8). `solverConfig` is empty. `schemaVersion` 1. Unknown keys, missing keys and non-finite numbers are rejected (master S2). Every model-domain rule of this table is restated in `validate()` of the reference script and judged on 17 cases (c03 L280 to L297). The learner-field ranges (whole mm) are checked by the form before the model is called and give the sentences of 2.8 with the same codes.

**Where the learner meets these inputs.** On entry, none: the preset is fixed. Activity 2 offers the tip choice, activity 3 the follower line (5 mm left, in line, 5 mm right), activity 2 More the base circle for a flat face (30, 20, 15 mm). "Change the cam" in More is the only place an invalid state can be typed. Solved problems open their exact case in the lab (master L1).

### 2.7 Outputs

Run outputs (once per case), SI:

| Output | Definition | Unit | Display (CC6) |
|---|---|---|---|
| `primeRadius`, `startHeight` | Rp; d (2.2) | m | mm, two decimals |
| `stations` | At each station (every 30° from 0°, plus any join not on a station): θ, s, the trace point T, the pitch point P and its distance from O, φ, the profile point and its distance from O; one-sided rows at a join | SI | mm two decimals; φ one decimal |
| `pressurePeaks` | Knife edge and roller: per stroke, the largest |φ|, its cam angle and its side; the dwell values | rad | degrees, one decimal; angles one decimal in More |
| `flatFace` | Flat face only: the furthest right and left the touching point goes from the follower's line, with their cam angles; least face width (8); least ρ (9) with its angle; `flatFaceBaseLimit` = max(0, −min(s + s″)) | m | mm, two decimals |
| `profileVerdict` | `follows`, `sharp-point` (least σ within tolerance of 0, nowhere negative) or `turns-back`; `turnBackIntervals` (cam angles, ordered, closed); least σ and its angle | none; rad; m/rad | words; degrees one decimal |
| `leastPitchCurveRadius` | Smallest `pitchCurveRadius` over the turn, its cam angle, and for a roller the cam's radius there, that radius minus Rr (revision 0.3, C03-Q1) | m, rad, m | knife edge and roller; omitted with reason `velocity-step-corner` for a program with a velocity step (a corner has no radius) and for a flat face |
| `status` | `valid` (all quantities finite); the verdict is data, not a failure (CM4) | none | none |

Query outputs at a cam angle θ (master S2; every quantity a `Numeric` with its own status):

| Output | Definition | Unit | Valid when |
|---|---|---|---|
| `s`, `slope`, `slope2` | From C02 at θ | m, m, m | always |
| `tracePoint` | T in the ground frame (2) | m | always |
| `pitchPoint`, `pitchRadius` | P in the cam frame; |P| | m | always |
| `pressureAngle` | φ (4); flat face: 0 | rad | always; at a join of a knife edge on a uniform-velocity stroke, the after-value with `before` given |
| `profilePoint`, `profileRadius` | Knife: P; roller: C (5); flat face: K (7); and the distance from O | m | always |
| `contactOffset` | Flat face only: s′ − e | m | flat face; omitted otherwise (master S2: not a fabricated zero) |
| `flatRadius` | Flat face only: ρ = Rb + s + s″ | m | flat face; at a join the after-value with `before` given |
| `travelRate` | σ (2.5) | m/rad | always; at a join one-sided values |
| `insideTurnBack` | True if θ lies in a turn-back interval | none | always |
| `pitchCurveRadius` | Radius of curvature of the pitch curve where it is convex (bulges away from O): |V| / (1 − dφ/dθ), with dφ/dθ of (6) (revision 0.3, C03-Q1). Not `pitchRadius`, which stays the distance of P from O | m | knife edge and roller where 1 − dφ/dθ > 0; status `not-convex` elsewhere, `singular` at a velocity-step join; omitted for a flat face. One-sided values at joins |
| `atJoin` | Present only within 1e-12 rad of a join: one-sided values of φ, σ and ρ | SI | at joins |

There are no branches (one cam point per θ), no `infeasible`, `singular` or `nonconverged` state.

### 2.8 Invalid, boundary and event states

Exact learner sentences (draft `[New]`). Values in braces are the model's values formatted as in 2.7.

| State | Status (master S2) | Trigger | Learner sentence | Result shown | Recovery |
|---|---|---|---|---|---|
| Ordinary | `valid` | Every case where the cam can be followed | (activity sentences, 3.3) | Current | — |
| Cam comes to a point | `valid`, verdict `sharp-point` | Least σ is zero to tolerance, nowhere negative | "The cam comes to a sharp point at {θ}°. The follower can still follow it, but only just." | Current; the point marked | — |
| Cam turns back on itself (flat face) | `valid`, verdict `turns-back` | ρ = Rb + s + s″ < 0 on an interval | "A flat face cannot follow this cam. Between {a}° and {b}° the curve it needs turns back on itself, because the base circle is too small for this motion. The base circle must be larger than {limit} mm." | Current; the looped part drawn dotted and labelled "cannot be followed"; the follower not drawn there | Larger base circle; Reset |
| Cam turns back on itself (roller) | `valid`, verdict `turns-back` | σ_roller < 0 on an interval | "A roller of {Rr} mm cannot follow this cam. Between {a}° and {b}° the cam it needs turns back on itself, because the pitch curve bends round more tightly there than the roller." | As above | Smaller roller or larger base circle; Reset |
| Pressure angle jumps (knife edge) | `valid`, event at the join | Knife edge at a join of a uniform-velocity stroke | "The pressure angle jumps from {φ_before}° to {φ_after}° here, because the follower's speed changes suddenly." | Current | — |
| Offset too large | `invalid-input`, `offset-too-large` | |e| ≥ Rp (knife, roller) | "The follower's line must cross the prime circle. Move it less than {Rp} mm from the cam centre." | Previous run, labelled "previous" (master U4) | Edit; Reset |
| Base circle out of range | `invalid-input`, `base-range` | Outside the field's range | "The base circle radius must be a whole number of millimetres from 10 to 60." | Previous run, labelled "previous" | Edit; Reset |
| Roller out of range | `invalid-input`, `roller-range` | Outside the field's range | "The roller radius must be a whole number of millimetres from 2 to 20." | Previous run, labelled "previous" | Edit; Reset |
| Offset out of range | `invalid-input`, `offset-range` | Outside the field's range | "The follower's line can be at most 15 mm to either side of the cam centre." | Previous run, labelled "previous" | Edit; Reset |
| Law not available with this tip | `unsupported`, `velocity-step-needs-knife-edge` | Roller or flat face with a uniform-velocity stroke | "Uniform velocity makes the speed change suddenly at the ends of the stroke, so the pitch curve has corners. Here it can be used with a knife edge only. Choose another law, or a knife edge." | Previous run, labelled "previous" | Change the law or the tip |
| Program invalid | C02's code (C02 SSOT 2.8) | Any C02 input rule | C02's sentence | Previous run, labelled "previous" | As in C02 |
| Not a number, unknown follower, unknown or missing key | `invalid-input`, `not-a-number`, `unknown-follower`, `unknown-key`, `missing-key` | Fields, case links, imports | "Enter a number." (fields); "This case cannot be opened. The preset is shown instead." (links, master U1) | Previous run / preset | Edit / automatic |
| Query outside the turn | query `unsupported`, `angle-out-of-range` | θ < 0, θ > 2π or not finite | Not reachable by a learner (the cursor wraps); as C02 | — | — |

A turned-back cam is a valid calculation with a verdict (CM4): the run is not a failure, its numbers are exact for the curve the formulas give, and the screen says plainly that the cam cannot be followed and why (CC8).

### 2.9 Method, sampling, query and tolerance

- **Method.** Closed form at each cam angle: C02's s, s′, s″, then (1) to (9). Largest |φ| on each stroke: candidates at the stroke ends and inner joins (one-sided) and at the roots of (d + s)s″ − (s′ − e)s′ found by a fixed 400-point scan and 80 bisections; the largest is taken. Turn-back intervals: σ on each smooth piece at 2000 points plus one-sided ends, sign changes refined by 80 bisections. Flat-face extremes of s′: roots of s″ = 0 by the same scan and bisection. The least s + s″, the least σ and the least convex radius: the piece ends and the roots of their derivatives, found the same way (σ uses C02's third derivative). All bounded; computed once per run; nothing depends on frame rate (CM2 as revised, finding C03-R13).
- **Query.** Exact at the given θ; never interpolated. Within 1e-12 rad of a join the query returns `atJoin` and the after-values (C02 SSOT 2.9). At 1e-9 rad either side it returns the ordinary one-sided values (c03 L271 to L274).
- **Sampling for drawing, tables and export.** Profile and pitch curve at every whole degree, plus each join as two points, plus the stations; the cam is drawn by straight lines between those points within each smooth piece, never across a turn-back interval's ends. The largest gap between the straight lines and the true roller cam of the preset, measured at 50 points inside each degree: 0.0027 mm (c03 L55), below 0.03 percent of the cam's size; display only. Cursor, metrics, sentences, grading and export never interpolate.
- **Model tolerance** (master S4 form, for T2 tests against the fixtures): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1e-9 and atol = 1e-9 × L for lengths (L = Rp + h, the natural length scale; for a flat face Rb + h), 1e-9 rad for angles, 1e-9 × L per radian for σ. The cam angle of a largest pressure angle is a flat maximum and is held to 1e-6 rad (agreement found 3.2e-7, c03 L303). Values printed in 5.1 are rounded for reading; T2 tests take the full-precision values of c03 output.
- **Two-method agreement recorded** `[Run]`, 22 December 2026, `py -3.11 -B` (c03 L302 to L314): pitch points 2.0e-16; pressure angle (atan2 against the numeric tangent of positions) 1.3e-13 rad; largest pressure angle (root of dφ/dθ against a golden-section search on position-only values) 2.3e-12 rad; roller cam (normal offset against the intersection of neighbouring roller circles) 7.4e-12; flat-face cam (envelope formula against the intersection of neighbouring face lines) 7.8e-14; flat-face extremes 4.8e-14; travel rate 1.3e-9; program recovered by lowering the follower onto the finished cam (polygon of 14 400 points, test angles off the vertices) 1.9e-8 roller, 2.9e-8 knife edge, 7.5e-9 flat face (the polygon's sag). The chapter run's own figures: ch04 L375 to L380. The chapter's drop test of a flat face on the C05 design-brief cam (held off 3.5410 mm at 216°, ch04 L339) is reproduced by this script's independent drop test (c03 L217).

### 2.10 What C03 owns, and what later topics may take from it

C03 owns, and is the only place that defines:

1. **The inversion and the translating pitch curve**: T, P, the station construction for in-line and offset followers (2.3, 3.7).
2. **The three translating cam profiles**: knife edge, roller (5), flat face (7); the travel rate σ (6), (9); the verdicts `follows`, `sharp-point`, `turns-back` and their intervals.
3. **The translating pressure angle** (4), its sign convention and its largest value on each stroke.
4. **The flat face's touching point, face width (8), profile radius (9) and `flatFaceBaseLimit`.**
5. **The cam drawing for any program.** This answers C02's finding C02-R10: C02 cannot draw a cam because C02 owns no geometry, and C02 cannot import C03 because C03 consumes C02 (a cycle, which plan CM1 rules out). Proposal: C02's Experiment shows the chapter cam as a fixed, labelled illustration made from this topic's reference output (the preset's profile at every whole degree, c03 L12 to L25 at 30° and the 1° table of a later Phase B data file), recorded as an asset with its source (from revision 0.3 the profile at every whole degree is in c03 L356 to L416 and fixture C03-F40); any other C02 program shows the follower alone, as C02 SSOT 4 already says (finding C03-R9). No runtime import from C02 to C03.
6. **The construction contract** of 3.7: tools, steps and marking for the learner-built pitch curve and profile.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, θ)`. Snapshot: topicId `C03`, modelId `c03-translating-cam`, modelVersion `0.1.0`, schemaVersion 1, conventionId `C-xy-ccw-v1`, solverConfig `{ method: "closed form and bisection", modelC02: "0.1.0" }`.

Candidate consumers (edges are the plan's CM1 proposals; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Note |
|---|---|---|
| C05 | items 1 to 4 (pitch points and tangents, pressure angle and its peaks, the pitch curve's radius of curvature from revision 0.3, ρ and the verdicts) | C05 owns the pitch curve's curvature as a taught quantity (consuming the number, not re-deriving it), the undercut test against the roller radius, the least base circle, offset or stroke angle that meets a limit, and the limit line (CD-10). It does not re-derive the pitch curve, the profile or the pressure angle |
| C02 | item 5 only as a static asset (no model edge) | Proposal above; C02-R10 |
| C04 | nothing computed; the inversion idea as prose | C04 owns the swinging follower's geometry (CM1) |

C03 does **not** own: the motion laws or the program (C02); the follower classification, the circles' definitions or the disc cam (C01); swinging followers (C04); curvature of the pitch curve, design limits and design searches (C05).

## 3. Teaching content and experiment design

Six sections (master L1, U1): Overview, Concepts, Experiment, Solved problems, Assessment, Recap. Chapter rules X1 to X10 and V1 to V8 of the Chapter 1 SSOT are applied as proposed by plan CN1 (CD-2). No Plant visit (CD-8, CV2).

**Content blocks.** The learner text of this section is `draft/content.md` (Phase B, revision 0.3). Each block there is marked with its ID: C03-OV and C03-SC (3.1), C03-C1 to C03-C7 (3.2), C03-EX and C03-A001 to C03-A003 (3.3), C03-P001 to C03-P009 (3.4), C03-P101 to C03-P108 (3.5), the construction steps C03-K1 to C03-K6 (3.7), C03-RC (3.8). Where the two differ, this section governs and the manuscript is corrected.

### 3.1 Overview (route `intro`)

- Application and question (1.3), with one original figure: the chapter cam with a roller follower beside its displacement diagram, the dot on both (CF3), caption "The follower rises 20 mm, waits, comes back and waits. This is the cam that does it for a roller of 10 mm."
- Prerequisite refresher: "In Cam/follower basics you met the base circle, the prime circle and the pitch curve. In Follower motion laws you chose how the follower should move. Here you find the cam that makes it move that way." Links to C01 and C02.
- Objectives: the four of 1.2 in learner words.
- Effort: not stated (1.1).
- One primary action, "Start the experiment"; secondary link to Concepts (master U8).

### 3.2 Concepts (route `concepts`)

Seven short blocks in dependency order (master L1). Each opens with one sentence and a figure; detail opens on request. Figures are stills of the Experiment's stage, original and code-drawn.

| ID | Title | What it says (draft `[New]` wording; teaching content `[Memory]`) | Figure | Prediction or check | Misconception |
|---|---|---|---|---|---|
| C03-C1 | Hold the cam, carry the follower | "To find the cam, stop it and take the follower round it the other way. Every position of the follower is then drawn on one still cam." The cam turns counter-clockwise, so the follower is carried clockwise (2.2) | The held-cam view with four follower positions | "Which way round do the stations go?" | (b) |
| C03-C2 | The pitch curve, in line | Station lines every 30°, stepped off clockwise from the start line; on each, the trace point is Rp + s from the centre: "40 mm on the low dwell and 60 mm on the high one" (c03 L12 to L23) | The twelve station points joined | "At 60° the displacement is 10 mm. How far from the centre is the dot?" (50 mm) | (b) |
| C03-C3 | The pitch curve, offset | "When the follower's line misses the centre, its line always touches a small circle of that radius, the offset circle. At each station draw the line touching the offset circle, find where it meets the prime circle and step off the displacement along it." (2.3; c03 L79) | Offset circle, one tangent line, the step | "Is the step along the radius?" (no) | (g) |
| C03-C4 | From pitch curve to cam | Knife edge: the cam is the pitch curve. Roller: draw a roller circle at every point; the cam is the curve touching them all from inside, along the normal, so it is not the pitch curve moved straight in (c03 L28). Flat face: draw the face at every point; the cam touches every face line (2.5). More: equations (5), (7); "a knife edge on a base circle of 40 mm and a roller of 10 mm on a base of 30 mm share one pitch curve" (c03 L34) | The three cams for one program | "Is the roller cam 10 mm inside the pitch curve along the radius?" | (a), (d) |
| C03-C5 | The pressure angle | "The cam pushes the follower along the line at right angles to the cam where they touch. The pressure angle is the angle between that push and the way the follower can move. The larger it is, the more the cam pushes the follower sideways." tan φ = (s′ − e)/(d + s), in line tan φ = s′/(Rp + s). Moving the line right lowers it on the rise and raises it on the return; past a point more offset stops helping the rise (2.4). More: the sign convention; the offset table | The push line and the angle at 52° | "On the chapter cam, which stroke has the larger pressure angle?" (the return, quicker) | (c), (e) |
| C03-C6 | The flat face | "A flat face touches the cam to one side of its centre line: s′, the slope of the displacement diagram, to the side of the cam centre, so s′ − e from the follower's line. On the rise it touches on one side, on the return on the other, so the face must be wide enough for both." Width = largest s′ − most negative s′. "If the base circle is too small, the curve the face needs turns back on itself, and no flat face can follow it." ρ = Rb + s + s″ must stay above zero (2.5) | The face at 60° and at 225°; a looped curve marked "cannot be followed" | "Does moving the stem sideways change the cam?" (no) | (d), (f) |
| C03-C7 | What this lab leaves out | "Everything here is the shape of a perfect cam for a perfect follower that always touches it. Nothing here shows forces, springs, wear or how the cam is cut." (CC8) | none | none | — |

Concept checks are unmarked and store nothing (Chapter 1 rule X7).

### 3.3 Experiment (route `experiment`)

One screen (V1), stage first: the cam and its follower on the left, the displacement diagram (from C02's query) on the right, tied by one dot (CF3); the cam's four curves in four line styles with names (CF2), equal scales and a scale bar (CF1). Showing the displacement diagram on entry is the justified exception to X1 (CP1, CD-9). Entry state: activity 1, paused, θ = 0, the preset (X8). Controls: Play/Pause, Reset this, the activity's one action, More, Next (V2). Policy `2d-only` (4).

| # | ID | Activity | Instruction (one sentence) | Handle and action | Observation after the action (template; value at the target state) | More |
|---|---|---|---|---|---|---|
| 1 | C03-A001 | Carry the follower round | "Press Hold the cam, then step the follower round." | Station step buttons (30°); action button Hold the cam (CF4) | After twelve steps: "The twelve dots are the pitch curve: {Rp} mm from the centre on the low dwell and {Rp + h} mm on the high one." Preset: 40, 60 (c03 L12 to L23) | The station table (c03 L12 to L23); the turning view and the held view side by side as two stills |
| 2 | C03-A002 | From pitch curve to cam | "Choose the follower's tip, then press Show the cam." | Tip choice (knife edge on a base of 40 mm, roller of 10 mm on a base of 30 mm, flat face on a base of 30 mm; the pitch curve of the first two is the same); action Show the cam. Optional: the construction tools of 3.7 for the learner's own points first (unmarked) | Knife edge: "For a knife edge the cam is the pitch curve itself." Roller: "The cam touches every roller circle from inside, along the line at right angles to the pitch curve. At 30° it is {gap} mm inside the roller's centre measured from the cam centre, not {Rr} mm." Preset 9.62, 10 (c03 L28). Flat face: "The cam touches the face up to {right} mm to one side and {left} mm to the other, so the face must be {width} mm wide." Preset 15.00, 20.00, 35.00 (c03 L49) | Flat face base circle choice 30, 20, 15 mm (c03 L198 to L207): 20 mm "The cam comes to a sharp point at 180°…"; 15 mm the turn-back sentence of 2.8 ("between 180° and 197° … larger than 20 mm"); equations (5) to (9) |
| 3 | C03-A003 | Watch the pressure angle | "Turn the cam and watch the angle between the push and the follower's travel." | The cam; follower-line choice (5 mm left, in line, 5 mm right) | In line: "The angle reaches {φr}° on the rise and {φd}° on the quicker return." Preset 17.0, 22.2 (c03 L60). 5 mm right: "The rise drops to 11.5° and the return grows to 27.3°. Moving the line helps one stroke and hurts the other." (c03 L61). 5 mm left: "The rise grows to 22.5° and the return drops to 17.0°." (c03 L59). With an offset, on a dwell: "Even at rest the push is off the follower's line: {φ low}° in the low wait and {φ high}° in the high wait." (7.2° and 4.8°, c03 L59, L61, L438) | Pressure-angle plot against cam angle; the table for 10 mm each side (c03 L58, L62) |

Task contract (template 3):

| ID | Objective | Starting state | Exact action that counts | Done (no score, X6, X7) | Feedback | Transfer |
|---|---|---|---|---|---|---|
| C03-A001 | LO1 | Preset, θ = 0, paused, turning view | Hold the cam on, and the follower stepped through all twelve stations | Marked explored after the twelfth station | The observation sentence; each station's dot stays on the cam | C03-P101 asks for three station points on a new cam |
| C03-A002 | LO2, LO4 | Preset, roller, pitch curve shown, cam hidden | Show the cam pressed for at least two tips | Marked explored after the second tip | The tip's sentence | C03-P103, C03-P107 |
| C03-A003 | LO3 | Preset, in line, θ = 0, paused, pressure angle shown | The cam turned through the rise and the return for at least two follower lines | Marked explored after the second line | The line's sentence | C03-P106 |

The optional unmarked guess of X5 may precede activity 3 ("Which stroke will push the follower further sideways?").

### 3.4 Solved problems (route `solve`)

Each problem opens its exact case in the lab (master L1); the case is the fixture named. All numbers are new (disposition **replaced**, 1.5). In every case the cam turns counter-clockwise and the stations are 30° apart (plan 6.3 heading 8). Worked problems reveal steps one at a time; practice problems start empty, check each answer, give hints on request and reveal the solution only on request (master U8). Each problem with a construction is solved twice, by construction (the tools of 3.7, with feedback per step in practice) and by calculation (plan 6.3 heading 8). Answer checks use the rule of 3.6.

**Plan case names and the IDs used here:**

| Plan name | ID here | Plan name | ID here |
|---|---|---|---|
| C03-W1 | C03-P001 | C03-P1 | C03-P003 |
| C03-W2 | C03-P002 | C03-P2 | C03-P004 |
| (none) | C03-P005 to C03-P009 (new; finding C03-R6) | Activities 1, 2, 3 | C03-A001, C03-A002, C03-A003 |

| ID | Type | Method | Given | Answer | Fixture |
|---|---|---|---|---|---|
| C03-P001 | Worked | Pitch point in line; roller touching point; pressure angle | The chapter cam, roller in line: base 30, roller 10, lift 20 mm; 120° SHM, 60°, 90° SHM, 90° | Station distances 40.00, 42.93, 50.00, 57.07, 60.00, 60.00, 60.00, 55.00, 45.00, 40.00, 40.00, 40.00 mm; cam distances 30.00, 33.31, 40.52, 47.27, 50.00, 50.00, 50.00, 45.56, 35.85, 30.00, 30.00, 30.00 mm; pressure angle 13.9° at 30°, 16.7° at 60°; largest 17.0° at 52.3° (rise) and 22.2° at 230.8° (return); knife edge on base 30: 21.2° and 27.3° | C03-F1 to C03-F5 |
| C03-P002 | Worked | Flat-face touching point, face width, profile radius | The chapter program, flat face, base 30 mm | Touching point 0, 10.61, 15.00, 10.61, 0, 0, 0, −17.32, −17.32, 0, 0, 0 mm from the follower's line; face at least 35.00 mm; ρ 52.50 mm at 0°, 40.00 at 60°, 10.00 at the start of the return, 25.00 at 210°, 55.00 at 240°; least 10.00 mm: the face follows | C03-F6 to C03-F8 |
| C03-P003 | Practice | Offset pitch point; roller cam; pressure angle | Roller base 25, roller 8, line 8 mm right; lift 30 mm; 150° UAR, 30°, 120° SHM, 60° | Prime 33 mm; start height 32.02 mm; s at the stations 0, 2.40, 9.60, 20.40, 27.60, 30.00, 30.00, 25.61, 15.00, 4.39, 0, 0 mm; φ 13.9° at 60°, −33.0° at 240°; largest 17.6° at 75° (rise), 34.9° at 256.6° (return); dwells 14.0° low, 7.4° high | C03-F11 |
| C03-P004 | Practice | Pitch point in line (knife edge); pressure angle; a velocity jump | Knife edge in line, base 20 mm; lift 25 mm; 90° UV, 90°, 120° SHM, 60° | Cam distances 20.00, 28.33, 36.67, 45.00, 45.00, 45.00, 45.00, 41.34, 32.50, 23.66, 20.00, 20.00 mm; φ jumps 0° → 38.5° at 0° (its largest on the rise), 29.3° at 30°, 23.5° at 60°, 19.5° → 0° at 90°; largest on the return 32.0° at 255.1° | C03-F12 |
| C03-P005 | Worked | Offset pitch point; pressure angle with offset | The chapter cam, roller, line 5 mm right | d = 39.69 mm; at 60° the trace point is 49.94 mm from O and φ = 11.4°; on the low dwell φ = −7.2° (push to the right); largest 11.5° (rise) and 27.3° (return) | C03-F10 |
| C03-P006 | Practice | Flat-face touching point and width | Flat face, base 35 mm; lift 16 mm; 100° CYC, 50°, 110° SHM, 100° | Touching point up to 18.33 mm right (at 50°) and 13.09 mm left (at 205°); face at least 31.43 mm; least ρ 16.44 mm at 73.7°: the face follows | C03-F13 |
| C03-P007 | Worked | Can a flat face follow? | Flat face, base 20 mm; lift 25 mm; 90° SHM, 30°, 90° SHM, 150° | Least s + s″ = −25.00 mm at 90° and 120°; ρ < 0 from 75.0° to 90° and from 120° to 135.0°: the cam turns back; base must exceed 25 mm; with 26 mm it follows | C03-F14 |
| C03-P008 | Practice | Can a flat face follow? | Flat face, base 25 mm; lift 12 mm; 60° UAR, 60°, 120° SHM, 120° | s″ = ±43.77 mm/rad² on the rise; ρ jumps from 74.77 to −12.77 mm at 30° and from −6.77 to 37.00 mm at 60°; the cam turns back from 30° to 60°; base must exceed 37.77 mm | C03-F15 |
| C03-P009 | Practice | A roller's touching point (added after the manuscript audit) | Roller base 35, roller 10, in line; at 40°, s = 8.00 mm, s′ = 20.00 mm/rad | Touching point (3.53, 43.64) mm in fixed axes, (30.76, 31.16) mm in the cam's axes, 43.79 mm from O | C03-F41 |

**C03-P001 (worked)** (c03 L10 to L33; ch04 L100 to L130, L148, L149). Known: Rb = 30 mm, Rr = 10 mm, e = 0, the chapter program. Unknown: the pitch curve and cam at the stations, the pressure angle. Diagram: base circle, prime circle, twelve station lines stepped clockwise.

1. Prime radius Rp = 30 + 10 = 40 mm. In line, d = Rp = 40 mm.
2. Station 30°: the rise is a quarter done (u = 30/120); C02 gives s = 2.93 mm and s′ = 10.61 mm/rad.
3. Hold the cam: the station line is 30° clockwise from the start line. The trace point is 40 + 2.93 = 42.93 mm along it from O; in the cam frame (42.93 sin 30°, 42.93 cos 30°) = (21.46, 37.18) mm.
4. Repeat at every station: 40.00, 42.93, 50.00, 57.07, 60.00, 60.00, 60.00, 55.00, 45.00, 40.00, 40.00, 40.00 mm (c03 L12 to L23).
5. Pressure angle at 30°: tan φ = s′/(Rp + s) = 10.61/42.93 = 0.247, φ = 13.9°, the push leaning left (rise). At 60°: 15.00/50.00, φ = 16.7°.
6. The normal at 30° in ground axes is (−10.61, 42.93)/44.22. The roller's touching point is 10 mm along it toward the cam: (0, 42.93) − 10 × (−0.240, 0.971) = (2.40, 33.22) mm; turned back 30°, (18.69, 27.57) mm, 33.31 mm from O (c03 L13).
7. Check the wrong idea: 42.93 − 10 = 32.93 mm along the radius is not on the cam; the cam is 9.62 mm inside the trace point measured from O (c03 L28).
8. Largest pressure angle (from the lab or by trying angles): 17.0° at 52.3° on the rise, 22.2° at 230.8° on the quicker return (c03 L26, L27).
9. Knife edge on the same base (Rp = 30 mm): the cam is its pitch curve; the angles grow to 21.2° and 27.3° (c03 L32, L33), because d + s is smaller.

**C03-P002 (worked)** (c03 L35 to L52; ch04 L131 to L146).

1. Flat face, Rb = 30 mm. The face is Rb + s above O and touches the cam s′ to the right of the follower's line (2.5).
2. Rise stations: s′ = 0, 10.61, 15.00, 10.61 mm/rad at 0°, 30°, 60°, 90°: the touching point moves up to 15.00 mm to the right (at 60°). Return: s′ = −17.32 mm/rad at 210° and 240°, most negative −20.00 at 225°: up to 20.00 mm to the left.
3. Face width at least 15.00 + 20.00 = 35.00 mm.
4. Profile radius ρ = Rb + s + s″: at 0° (start of rise) 30 + 0 + 22.50 = 52.50 mm; at 60° 30 + 10 + 0 = 40.00 mm; just after 180° 30 + 20 − 40 = 10.00 mm; at 210° 25.00 mm; at 240° 55.00 mm.
5. The least, 10.00 mm, is above zero: the face follows. It would come to a point with a base of 20 mm; any smaller and it could not follow (c03 L201 to L206).

**C03-P003 (practice).** Roller base 25 mm, roller 8 mm, follower line 8 mm to the right; lift 30 mm; rise 150° (uniform acceleration and retardation), dwell 30°, return 120° (simple harmonic), dwell 60°. Find the prime radius and start height, the displacement at each station, the pressure angle at 60° and 240°, and on each dwell.
Hints: "d = √(Rp² − e²)." "On the offset construction the step is along the line touching the 8 mm circle." "tan φ = (s′ − e)/(d + s)."
Solution (c03 L84 to L101; ch04 L158 to L173): Rp = 33 mm, d = √(33² − 8²) = 32.02 mm. Displacements as in the table. At 60°: s = 9.60, s′ = 18.33: tan φ = (18.33 − 8)/(32.02 + 9.60), φ = 13.9°. At 240°: s = 15.00, s′ = −22.50: tan φ = (−22.50 − 8)/(47.02), φ = −33.0° (push to the right). Low dwell: atan(−8/32.02) = −14.0°; high dwell atan(−8/62.02) = −7.4°. Largest: 17.6° at 75° on the rise (at the join half way, where s″ changes sign), 34.9° at 256.6° on the return. "The return goes past 30°; Cam design constraints takes that up."
Feedback: "17.1 at 240°": "On the return s′ is negative, so s′ − e is −30.5, not −14.5." "φ = 0 on the dwell": "With an offset the push leans even at rest."

**C03-P004 (practice).** Knife edge in line, base 20 mm; lift 25 mm; rise 90° uniform velocity, dwell 90°, return 120° simple harmonic, dwell 60°. Find the cam's distance from O at each station and the pressure angle at 0°, 30°, 60° and just before 90°.
Hints: "For a knife edge Rp = Rb." "Uniform velocity: s′ = h/β everywhere on the rise." "At 0° and 90° the speed changes suddenly: give the value on each side."
Solution (c03 L102 to L119; ch04 L176 to L192): distances 20 + s. s′ = 25/(π/2) = 15.92 mm/rad on the rise. φ: at 0° from 0° (dwell) to atan(15.92/20) = 38.5° (rise), the largest on the rise; at 30° atan(15.92/28.33) = 29.3°; at 60° 23.5°; just before 90° atan(15.92/45) = 19.5°, then 0°. Largest on the return 32.0° at 255.1°.
Feedback: "38.5 at 90°": "Just before 90° the follower is 45 mm out, so the angle is smaller: 19.5°."

**C03-P005 (worked)** (c03 L57 to L81).

1. Roller base 30, roller 10, follower line 5 mm to the right: Rp = 40 mm, d = √(40² − 5²) = 39.69 mm.
2. Draw the offset circle, radius 5 mm. At the station for 60°, the follower's line touches it at (2.50, −4.33) mm in the cam frame (the point (5, 0) turned back 60°) (c03 L79).
3. Along that line, the prime circle is 39.69 mm from the touching point; step off s = 10.00 mm beyond it: 49.69 mm along the line, 49.94 mm from O (c03 L67).
4. Pressure angle at 60°: tan φ = (15.00 − 5)/(39.69 + 10.00), φ = 11.4°: the offset has lowered it from 16.7°.
5. On the low dwell: tan φ = (0 − 5)/39.69, φ = −7.2°: the push leans to the right even at rest.
6. Largest values: 11.5° on the rise, 27.3° on the return (c03 L77, L78), against 17.0° and 22.2° in line. Moving the line helps the rise and hurts the return; 10 mm to the right helps the rise less than 5 mm, 14.5° at its very start, and the return grows to 32.5° (c03 L62).

**C03-P006 (practice).** Flat face, base 35 mm; lift 16 mm; rise 100° cycloidal, dwell 50°, return 110° simple harmonic, dwell 100°. Find how far the touching point moves to each side, the least face width and whether the face can follow.
Hints: "The touching point is s′ from the follower's line." "Cycloidal: largest s′ = 2h/β; simple harmonic: (π/2)h/β." "Check that Rb + s + s″ stays above zero."
Solution (c03 L120 to L137): 2 × 16/1.745 = 18.33 mm right at 50°; (π/2) × 16/1.920 = 13.09 mm left at 205°; width 31.43 mm. Least Rb + s + s″ = 16.44 mm at 73.7°: the face follows.
Feedback: "36.67 for the width": "The face must reach 18.33 mm one way and 13.09 mm the other, not 18.33 mm both ways."

**C03-P007 (worked)** (c03 L138 to L163).

1. Flat face, base 20 mm; lift 25 mm; rise 90° SHM, dwell 30°, return 90° SHM, dwell 150°.
2. On the rise s″ = (π²/2)(h/β²) cos πu = 50 cos πu mm/rad², so s + s″ = 12.5 + 37.5 cos πu. At the end of the rise (u = 1) it is −25 mm, and Rb + s + s″ = 20 − 25 = −5 mm.
3. It is below zero from where 12.5 + 37.5 cos πu = −20, cos πu = −0.867, u = 0.834: 75.0° to 90°. The return mirrors it: 120° to 135.0° (c03 L159).
4. Verdict: "A flat face cannot follow this cam. Between 75° and 90°, and between 120° and 135°, the curve it needs turns back on itself." A face lowered onto that drawn curve is held off the intended motion from 53.1° to 94.8° and from 115.2° to 156.9°, by as much as 0.25 mm at 64.2° and at 145.8° (c03 L427 to L437). From 53.1° to 90° it rests on the point the curve reaches at 90°, so the hold-off is 45 sin θ − (20 + 25 sin² θ).
5. The base must exceed 25 mm; with 26 mm the least radius is 1.00 mm and the face follows (c03 L161 to L163).

**C03-P008 (practice).** Flat face, base 25 mm; lift 12 mm; rise 60° uniform acceleration and retardation, dwell 60°, return 120° simple harmonic, dwell 120°. Can a flat face follow? If not, where does the cam turn back, and how large must the base circle be?
Hints: "For this law s″ = ±4h/β², the same size all the way." "In the second half of the rise s″ is negative." "Check just after 30° and just before 60°."
Solution (c03 L164 to L195): s″ = 4 × 12/(π/3)² = 43.77 mm/rad². Second half: Rb + s + s″ = 25 + s − 43.77, from 25 + 6 − 43.77 = −12.77 mm just after 30° to 25 + 12 − 43.77 = −6.77 mm just before 60°: negative throughout. The cam turns back from 30° to 60°; the base must exceed 43.77 − 6 = 37.77 mm.
Feedback: "Only at 60°": "It is negative from the middle of the rise, where s″ changes sign."

**C03-P009 (practice).** Roller follower in line: base 35 mm, roller 10 mm; at a cam angle of 40° the follower is 8.00 mm up and s′ = 20.00 mm/rad. Find the point where the cam touches the roller, in the fixed axes and in the cam's axes, and its distance from the centre.
Hints: "The normal at the trace point passes through the point s′ to the side of the cam centre." "Step 10 mm from the trace point along the normal, then turn the point back through the cam angle."
Solution (c03 L442 to L445): trace point (0, 53.00); the normal passes through (20, 0), 56.65 mm away, unit (0.353, −0.936); touching point (3.53, 43.64) mm, 43.79 mm from the centre; in the cam's axes (30.76, 31.16) mm.
Feedback: "43.00": "That is 10 mm straight down the follower's line; the roller touches the cam along the normal." "3.53 for x in the cam's axes": "That is in the fixed axes; turn the point 40° clockwise."

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one question at a time; free retry; no answer shown first; hints on request (two rungs); feedback per item for the common slip (master L1, U8). The items are fixed; rotation of parameter sets is left to faculty (FC-5). Every slip named in the feedback column was computed and confirmed to fall outside the answer rule (c03 L221 to L264), except two slips that the rule accepts and that are therefore given no feedback (c03 L242, L244; 3.6).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Hints | Feedback on the common slips |
|---|---|---|---|---|---|---|
| C03-P101 | LO1 | Construction (graded, 3.7): place three points | A part-built pitch curve (accessible text): "Roller follower in line: base circle 25 mm, roller 10 mm. The follower rises 24 mm with simple harmonic motion over 120°, waits 60°, comes back over 120° with simple harmonic motion and waits 60°. The cam turns counter-clockwise. Nine station points are drawn. Place the points for the stations at 60°, 210° and 270°." | Points 47.00, 55.49 and 38.51 mm from O, on the station lines 60°, 210° and 270° clockwise from the start line (c03 L223 to L225) | 1: "Step the stations off clockwise, against the turning." 2: "The distance from the centre is the prime radius plus the displacement at that station." | Point on the anticlockwise side: "The cam turns counter-clockwise, so you carry the follower round clockwise." 10 mm too close: "Measure from the prime circle, 35 mm, not the base circle." Point at the next station's height: "Read the displacement at this station's angle." |
| C03-P102 | LO1 | Calculate, two boxes | "Roller follower 8 mm to the right of the cam centre: base 30 mm, roller 10 mm. At 60° the displacement is 10.00 mm. (a) How high above the cam centre is the roller's centre? (b) How far is it from the cam centre?" | 49.19 mm; 49.84 mm (c03 L226 to L228) | 1: "With an offset the start height is √(Rp² − e²), not Rp." 2: "Then add s, and use Pythagoras with e." | 50.00 for (a): "That ignores the offset: the follower's line meets the prime circle lower down." 50.64 for (b): "Start from √(40² − 8²) = 39.19, not 40." |
| C03-P103 | LO2 | Choose two | Four curves drawn for one program (roller base 25 mm, roller 12 mm, lift 18 mm; 90° SHM, 60°, 90° SHM, 120°): (A) the path of the roller's centre; (B) a curve touching every roller circle from inside; (C) curve A moved 12 mm straight in toward the centre at every point; (D) a circle of 25 mm. "Which is the cam for this roller? Which would be the cam for a knife edge whose tip follows curve A?" | B for the roller; A for the knife edge (c03 L229 to L231: at 45°, A 46.00, B 35.10, C 34.00 mm; B and C differ by up to 1.15 mm) | 1: "The roller touches the cam along the line at right angles to the path, not along the radius." 2: "A knife edge's tip is the trace point itself." | C for the roller: "Moving straight in toward the centre is not along the normal; on the rise and return the two differ." D: "That is the base circle; the cam only meets it on the low dwell." |
| C03-P104 | LO2 | Calculate, one box and choose one | "Roller follower in line: base 28 mm, roller 12 mm. At 45° the follower is 9.00 mm up and s′ = 18.00 mm/rad. (a) How far from the cam centre is the point where the cam touches the roller? (b) Is that point on the station line?" | (a) 37.96 mm; (b) no: 6.3° off it, on the normal (c03 L232 to L234) | 1: "The normal at the roller's centre leans by the pressure angle, here tan φ = 18/49." 2: "Move 12 mm along the normal, then measure from O." | 37.00: "That is 12 mm straight in along the radius; the touching point is along the normal." 37.00 + (b) yes: as above |
| C03-P105 | LO3 | Calculate, two boxes | "Roller follower in line: base 22 mm, roller 8 mm. Cycloidal rise of 15 mm over 100°. Find the pressure angle at (a) 50° and (b) 25°." | 24.6°; 15.3° (c03 L235 to L237) | 1: "s′ = (h/β)(1 − cos 2πu), with β in radians." 2: "tan φ = s′/(Rp + s), Rp = 30 mm." | 30.2 at 50°: "Use the prime radius, 30 mm, not the base." 29.8: "Add the displacement, 7.5 mm, to the prime radius." 0.5: "Put the stroke angle in radians before dividing." |
| C03-P106 | LO3 | Calculate, two boxes, choose one | "Roller follower: base circle 22 mm, roller 8 mm. It rises 15 mm with cycloidal motion over 100°, waits 40°, comes back with simple harmonic motion over 120° and waits 100°. The follower's line is 6 mm to the right of the cam centre. (a) The size of the pressure angle at 200° (half way down). (b) The pressure angle on the low dwell. (c) Compared with a line through the cam centre, this line makes the return's pressure angle: larger / smaller / no different." | 25.1°; 11.5°; larger (c03 L240 to L245) | 1: "s′ = −11.25 mm/rad at 200°, and d = √(30² − 6²)." 2: "tan φ = (s′ − e)/(d + s)." | 16.7 for (a): "That is the in-line value; the offset changes it." 8.1: "s′ − e is −17.25, not −5.25." 0 for (b): "With an offset the push leans even at rest." 7.6 for (b): "On the low dwell the follower is d from the centre, not Rp + h." "Smaller": "On the return s′ is negative, so moving right makes s′ − e larger in size." |
| C03-P107 | LO4 | Calculate, three boxes | "Flat-face follower on a stem whose line passes through the cam centre, base 55 mm. It rises 22 mm with simple harmonic motion over 110°, waits 50°, comes back with cycloidal motion over 80° and waits 120°. (a) How far to the right of the stem does the face touch the cam on the rise, at most? (b) How far to the left on the return? (c) The least width of face." | 18.00 mm; 31.51 mm; 49.51 mm (c03 L248 to L255) | 1: "The touching point is s′ from the stem; find the largest s′ of each stroke." 2: "Simple harmonic: (π/2)h/β; cycloidal: 2h/β." | 22.92 for (a): "That uses the cycloidal factor; the rise is simple harmonic." 24.75 for (b): "That uses the simple harmonic factor; the return is cycloidal: 2h/β." 63.03 for (c): "That is twice the larger side; the face must reach each side once, so add (a) and (b)." 31.51 for (c): "The face must also reach the other side: add (a)." |
| C03-P108 | LO4 | Calculate one box, choose one | "Flat-face follower, base 25 mm. It rises 18 mm (simple harmonic, 120°), waits 30°, returns with simple harmonic motion over 60° and waits 150°. Just after the return starts, s″ = −81.0 mm/rad². (a) What is Rb + s + s″ there? (b) Can a flat face follow this cam?" | (a) −38.0 mm; (b) no: the curve turns back on itself from 150° to 170.6° (c03 L259 to L263) | 1: "Just after 150° the follower is still 18 mm up." 2: "If Rb + s + s″ is below zero anywhere, the face cannot follow." | −56.0: "Add the displacement, 18 mm." 124.0: "s″ is negative here: the follower starts to come down." 43.0: "That is just before the return starts, on the dwell." |

Item text is draft `[New]` with no faculty review. Learner screens show the objective in words, not these IDs (master U8).

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer in the unit printed beside the field. Proposed `[New]`, pending FC-7: rtol = 0.01, with atol 0.02 mm for lengths and 0.2° for pressure angles; cam angles, where asked, 0.5° with rtol 0 (as C02 SSOT 3.6). Choices are marked on the exact set. The printed answer is always accepted.

**Construction marking** (Assessment only; plan CG3 as proposed): a placed point is accepted when its distance from O is within 3 percent of the lift of the expected distance and its direction from O within 2° of the expected direction (c03 L221). Geometry is marked, never pixels. A roller circle counts when its centre is an accepted point and its radius is the typed roller radius; a face line counts when it passes through an accepted point within 2° of right angles to the follower's line.

One percent rejects every listed slip (c03 L264). Two slips land inside the band and are therefore accepted, not given feedback: using Rp + s for d + s with a 6 mm offset gives 24.7° against 25.1°, and atan(e/Rp) gives 11.3° against 11.5° (c03 L242, L244). Both are small approximations, not wrong methods; faculty may decide otherwise (FC-7). The pressure angle is calculated in C03, not measured on a drawing: CG3's "measured pressure angle within 2°" is not used (finding C03-R5).

### 3.7 Construction contract (master L3)

The learner builds the pitch curve and the cam; the application draws only what it says it draws. Equal-aspect mathematical coordinates in mm with a scale bar (CF1); no physical print scale is claimed (master L3). Each tool has a form and a keyboard route; undo and redo for every step.

**Required tools** (plan CG2, with two additions):

| Tool | What it makes | Used in |
|---|---|---|
| Circle about O, typed radius | Base circle, prime circle, offset circle | K1 |
| Line from O at a typed angle, measured clockwise from the start line | In-line station lines | K2 |
| Line touching the offset circle at a station | Offset follower lines | K2 |
| Step a typed length along a line from where it meets a circle | Station point | K3 |
| Circle of typed radius about a placed point | Roller circles | K5 |
| Line through a placed point at right angles to a line (added: CG2 has no such tool, finding C03-R4) | Flat-face lines | K5 |
| Measure: distance from O, angle between two lines (added; ungraded) | Checking | any |
| Mark a point; undo; redo | | all |

**Steps.** K1 draw the base circle (and the prime circle for a roller; the offset circle if offset). K2 draw the twelve station lines clockwise from the start line (in line: through O; offset: touching the offset circle). K3 on each, step off the displacement from the prime circle (offset: along the follower's line from where it meets the prime circle) and mark the point. K4 "Draw the pitch curve": the application joins the learner's points by a smooth curve and labels it "drawn through your points". K5 roller: a roller circle at each point; flat face: a face line through each point at right angles to its station line. K6 "Draw the cam": the application draws the curve through the learner's points (knife edge) or touching the learner's circles or lines from inside (roller, flat face), from the learner's own geometry, labelled "drawn from your circles"; then the model's cam may be revealed on request for comparison (master L3: no answer before a requested reveal).

**Marking.** Assessment item C03-P101 marks K3 points by 3.6. The Experiment's construction (activity 2) and the Solved problems' constructions give feedback per step and are not scored (X7).

### 3.8 Recap (route `summary`)

| Item | Content |
|---|---|
| Inversion | Hold the cam still; carry the follower round clockwise (the cam turns counter-clockwise); stations every 30° |
| Pitch curve | In line: Rp + s along each station line. Offset: along the line touching the offset circle, d = √(Rp² − e²) to the prime circle, then s |
| Cams | Knife edge: the pitch curve. Roller: the curve touching every roller circle, along the normal. Flat face: the curve touching every face line |
| Pressure angle | tan φ = (s′ − e)/(d + s); in line tan φ = s′/(Rp + s); flat face 0. An offset to the right lowers it on the rise and raises it on the return; more offset stops helping past a point |
| Flat face | Touches s′ from the centre line; width ≥ largest s′ − most negative s′; it can follow only if Rb + s + s″ stays above zero |
| Take-away (draft) | "The motion fixes the pitch curve. The follower's tip fixes the cam. And some motions cannot be followed at all by some followers." |
| Limitations | Perfect parts, always in contact; one direction of rotation; no forces, springs or wear |
| Misconceptions corrected | (a) to (g) of 1.3, one line each |
| Glossary | The terms of plan 4.3 used in C03, plain word first |
| Next | C05 Cam design constraints and C04 Oscillating roller cam, each shown with its real status (master U8) |

A printable sheet holds this table (master E2, U8).

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7). Only differences and content details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern stage-first: primary slot the cam and follower (true shape, CF1), secondary the displacement diagram from C02's query (CP1). Activity row (three names), instruction, stage (cam left, diagram right at a main width of 900 px or more; stacked, cam first, below 900 px), observation, five controls (V2). Mobile order: instruction, cam, diagram, observation, controls, More. Essential controls: the cam handle, Play/Pause, Reset this, the activity's action or choice, More, Next. Advanced (in More): station step buttons, exact angle field, the tables of 3.3, equations, the pressure-angle plot, the construction tools (3.7), "Change the cam" |
| Parameter schema | 2.6. No numeric field on entry. "Change the cam" (More) shows the tip choice, base circle, roller (roller only) and the follower line with its side in words, all whole mm, and a link "Change the motion" that opens C02's program fields (lift, angles, laws); commit on Enter or blur recomputes (master U4); the sentences of 2.8 for invalid drafts. Hidden effective values (all keys of 2.6) are listed in More and in the export |
| Cam drawing | Four curves in four line styles with names (CF2): base circle thin solid, prime circle thin dashed, pitch curve dotted, cam thick solid; the offset circle thin dash-dot when e ≠ 0. The cam is drawn from the model's points (2.9), never by the renderer's own geometry (master U7, A3). A turned-back stretch is drawn dotted in the warning colour with the label "cannot be followed"; the follower is not drawn on it. A sharp point is marked with a small ring. Scale bar in mm; equal scales; no physical print scale claimed (CF1, master L3) |
| Held-cam view | Action button "Hold the cam" (CF4): the cam stops, the follower and its line are carried round clockwise from station to station; the previous positions stay as faint copies; the button reads "Let the cam turn" to go back. Both views show the same model values |
| Displacement diagram | C02's diagram of s against θ, 0° to 360°, ticked every 30°, segments named (CP2); range 0 to the lift plus 5 mm; the dot at the cursor matches the follower on the cam (CF3). Only s is shown in C03; v, a and j stay in C02 |
| Pressure-angle plot | In More (activity 3): φ against θ, fixed range −40° to +40° for every case of activity 3 (the largest is 27.3° at 5 mm right, c03 L61), the side in words on the axis ("push leans left" above, "push leans right" below); in "Change the cam" the range is the case's largest size rounded up to the next 10°. A jump is drawn as a gap with a ring at each end |
| Playback | Play turns the cam at one turn in 6 s on screen; no time axis and no speed are shown (C03 depends on angle only, finding C03-R16). The cursor wraps at 360°. Drag to turn; arrow keys 5°, Page Up and Page Down 30° (one station), step buttons 1°; a move that would pass a join stops on it once; a drag released within 0.5° of a join snaps to it. Entry paused at θ = 0 (X8) |
| Visualisation policy (U7) | `2d-only` (the starter's proposal, plan CV1): a disc cam and a sliding follower are plane figures; the construction is drawn in the plane. No 3D dependency or asset. No Plant visit (CD-8) |
| Construction | 3.7: the tools have forms (radius, angle, length) and keyboard routes; each placed object is listed in an accessible list with its values in mm and degrees; undo and redo; the application's own curve through the learner's objects is labelled as such. Marking by geometry (3.6) |
| Compare, feedback, saved observation | Activity 2 compares tips on the same pitch curve; activity 3 compares follower lines on fixed axes; the changed input is named in the caption (master U5). Observations follow X6 and X7; a learner note may be saved with the run (master E1) |
| Accessibility | Every curve has a text equivalent (the station table); the pressure angle is given as size and side in words; colour is never the only cue (line styles and labels, CF2); the construction is fully operable by keyboard and forms (master L3, U6) |
| Invalid and recovery | Sentences of 2.8; previous result labelled "previous" and export disabled until a valid commit (master U4); Reset this always visible (X4) |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "C03"; `modelId` "c03-translating-cam"; `modelVersion`; `schemaVersion` 1; `contentVersion`; `conventionId` "C-xy-ccw-v1"; `parametersSI` (every key of 2.6, with the nested C02 program in full); `solverConfig` `{ method: "closed form and bisection", modelC02: "0.1.0" }`; `assumptions` (the list of 2.1 row Assumptions); `runId` (SHA-256 of the canonical snapshot, master S2); `upstream` (C02's `modelId`, `modelVersion` and the program's own `runId`); `status` (`valid`); `outputs` (every run output of 2.7: prime radius, start height, the station rows, the pressure peaks, the flat-face results, the verdict with its intervals and least travel rate); `sampling` (coordinate "theta", unit "rad", the angles exported, joins as two rows); `construction` (when the learner built one: each object with its tool, inputs and result in SI, in order; never a score); `learnerNote`; `createdAt`. No personal data.

**CSV** (the sample table, one row per sample; a join gives two rows): headers `row,theta_deg,theta_rad,side,s_m,slope_m,slope2_m,trace_x_m,trace_y_m,pitch_x_m,pitch_y_m,pitch_r_m,pressure_angle_rad,pressure_angle_deg,profile_x_m,profile_y_m,profile_r_m,contact_offset_m,flat_radius_m,travel_rate_m,turns_back,pitch_curve_radius_m`. `side` is `before`, `after` or empty; `contact_offset_m` and `flat_radius_m` are empty unless the follower is a flat face (not a fabricated zero, master S2); `pressure_angle` is 0 for a flat face; `turns_back` is `yes` or `no`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, −, @ are prefixed with an apostrophe; numeric cells are never prefixed. The JSON record is the metadata companion of the CSV (master E2).

**Print record:** objective, the program and the cam's inputs, the cam drawing at the cursor with its scale bar, the learner's observation, results (station table, largest pressure angles or face width and least profile radius, the verdict), assumptions (C03-C7), conclusion (the activity's observation sentence).

**Import:** re-validate and re-solve under the current models of C02 and C03; reject unsupported versions, out-of-domain values and imported results or scores (master E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the two reference scripts, never from an application model (master S4). Lengths in mm and angles in degrees only for reading; the model takes SI. Tolerance: 2.9. Full-precision values are in c03 output at the lines cited; the chapter output's printed digits are cited where it holds the value (all 249 checked values agree, c03 L317). Chapter lines cited only for their wording, headers or the chapter's own agreement figures (ch04 L10, L101, L116, L174, L175, L336, L338, L375 to L380) were read, not digit-checked; the values of ch04 L336 and L338 match c03 L217 to L219 by eye. Unless stated, the program is the chapter program (lift 20 mm; rise 120° SHM, dwell 60°, return 90° SHM, dwell 90°) and the follower is a roller, base 30, roller 10, in line.

| ID | Effective inputs and query | Expected outputs or status | Source (line) and independent method | Purpose |
|---|---|---|---|---|
| C03-F0 | Starter hand-check: knife edge in line, base 30 mm, chapter program; profile distance from O on each dwell | **Low dwell (300°): 30.0 mm; high dwell (150°): 50.0 mm** (base + lift). The starter's "radius 30 mm" holds on the low dwell only | c03 L4, L5; ch04 L6 (plan H-03) | Starter check kept and its dwell stated (finding C03-R1) |
| C03-F1 | Preset station table, 0° to 330° every 30°, plus 52.5° and 225° | Trace distances 40, 42.92893218813452, 50, 57.07106781186548, 60, 60, 60, 55, 45, 40, 40, 40 mm; pressure angles 0, 13.87828…, 16.69924423399362, 10.528…, 0, 0, 0, −17.480…, −21.051…, 0, 0, 0°; profile at 30° (18.6877, 27.5708), 33.3073 mm; at 60° 40.5237; at 90° 47.2747; at 210° 45.5609; at 240° 35.8479 mm | c03 L12 to L25 (A against B1 neighbouring circles, 7.4e-12, c03 L313); ch04 L102 to L113, L118 to L130 | LO1, LO2 nominal |
| C03-F2 | Preset, largest pressure angle per stroke | Rise 17.023866184995768° at 52.308693978123°; return −22.207654298596484° at 230.76847951640775° | c03 L26, L27 (A roots of dφ/dθ against B1 golden search, 2.3e-12 rad, c03 L307); ch04 L114, L115 | LO3 peak |
| C03-F3 | Preset at 30°: cam against "trace point minus the roller radius along the radius" | The cam is 9.621593607750674 mm inside the trace point measured from O; the radial slip gives 32.928932188134524 mm instead of 33.3073 | c03 L28 | Misconception (a) |
| C03-F4 | Knife edge in line, base 30 | Rise 21.171302726103587° at 50.348325209380036°; return 27.311729924029194° at 232.238756092965° | c03 L32, L33; ch04 L148, L149 | Tip comparison |
| C03-F5 | Knife edge base 40 against roller 30 + 10 | One pitch curve: largest difference 0.0 m | c03 L34 | Prime-circle identity |
| C03-F6 | Flat face, base 30, station table | Contact offsets 0, 10.6066, 15, 10.6066, 0, 0, 0, −17.3205, −17.3205, 0, 0, 0 mm; ρ 52.5, 48.84, 40, 31.16, 50, 50, 10, 25, 55, 30, 30, 30 mm (after-values at joins) | c03 L36 to L48 (A envelope against B1 neighbouring face lines, 7.8e-14, c03 L305); ch04 L133 to L144 | LO2, LO4 nominal |
| C03-F7 | Flat face, base 30, extremes | 15.000000000000002 mm right at 60°, 20.0 mm left at 225°, width 35.0 mm; least s + s″ −20.0 mm at 180°, least ρ 9.999999999999998 mm; base must exceed 20.0 mm; follows | c03 L49 to L52 (A roots of s″ against B1 grid, 4.8e-14, c03 L304); ch04 L145, L146 | LO4 |
| C03-F8 | Flat face, base 30, offset 7 mm | Same cam (difference 0.0 m); 8.000000000000004 mm right of the stem, 27.0 mm left, width 35.0 mm | c03 L53, L54 | Offset does not change a flat-face cam (finding C03-R12) |
| C03-F9 | Preset with e = −10, −5, 0, +5, +10 mm | Start heights 38.72983346207417, 39.68626966596886, 40, 39.68626966596886, 38.72983346207417 mm; rise peaks 28.0043, 22.4799, 17.0239, 11.5325, 14.4775 (at 0°); return peaks 14.4775 (at 270°), 17.0454, 22.2077, 27.3098, 32.4516°; dwell values per c03 | c03 L58 to L62; ch04 L151 to L155 | LO3 offset effect (finding C03-R10) |
| C03-F10 | C03-P005: e = +5 mm, station table and construction | At 60°: tangent point (2.5, −4.330127018922193) mm on the offset circle; prime circle 39.68626966596886 mm along the line; trace point 49.93721451302002 mm from O; φ 11.379488336074058°; low dwell −7.180755781458282°; peaks 11.53250345328032° at 54.836°, −27.309843198564025° at 232.238° | c03 L63 to L81 | LO1 offset construction, LO3 |
| C03-F11 | C03-P003 (plan P1) | Prime 33, start height 32.01562118716424 mm; table c03 L86 to L97 (φ 13.94646679068525° at 60°, −32.97230375752506° at 240°, −14.029665401288815° low dwell, −7.3505476171355175° high dwell); peaks 17.604515470681267° at 75.0°, −34.91489195407791° at 256.63600499768575°; follows | c03 L84 to L101; ch04 L158 to L173 | Practice; peak at an inner join |
| C03-F12 | C03-P004 (plan P2), knife edge with a uniform-velocity rise | Distances 20, 28.3333, 36.6667, 45, 45, 45, 45, 41.3388, 32.5, 23.6612, 20, 20 mm; φ jumps 0 → 38.51188725396658° at 0° and 19.477548933942963 → 0° at 90°; return peak −32.005383208083494° at 255.07990996536026° | c03 L102 to L119; ch04 L176 to L192 | Event at a velocity step |
| C03-F13 | C03-P006, flat face base 35 | 18.33464944418634 mm right at 50°, 13.09090909090909 mm left at 205°, width 31.425558535095433 mm; least s + s″ −18.5624102169721 mm at 73.67°; least ρ 16.437589783027903 mm; follows | c03 L120 to L137 | LO4 practice |
| C03-F14 | C03-P007, flat face base 20; then base 26 | Least s + s″ −25.0 mm at 90°; least σ −5.000000000000004 mm/rad; **turns back** 75.03678256669288° to 90.0° and 119.99999999999999° to 134.96321743330708°; drop test held off 0.0702, 0.0276, 0.0843, 0.0, 0.0843 mm at 80°, 85°, 90°, 105°, 120°; over the whole range held off 53.13° to 94.76° and 115.24° to 156.87°, largest 0.25 mm at 64.16° and 145.84°. Base 26: least σ 1.0000000000000009 mm/rad, follows | c03 L138 to L163, L427 to L437 (B2 drop test, independent of the formulas) | Named state `turns-back` |
| C03-F15 | C03-P008, flat face base 25, UAR rise | ρ jumps 74.77075133348993 → −12.770751333489926 mm at 30° and −6.770751333489922 → 37.00000000000001 mm at 60°; **turns back** 30° to 60°; base must exceed 37.770751333489926 mm; drop test 0.7000547870227164, 0.3753961917533355, 0.9479051619617068 mm at 35°, 45°, 55° | c03 L164 to L195 | Turn-back that starts and ends at joins |
| C03-F16 | Chapter program, flat face, base 30 and base 20 | Base 30: least ρ 10 mm at 180°, follows. Base 20: least ρ 0.0 mm at 180°: **sharp point**, still follows | c03 L198 to L203 | Boundary state `sharp-point` |
| C03-F17 | Chapter program, flat face, base 15 | Least ρ −5.000000000000001 mm; turns back 180.0° to 196.77865488096035°; drop test 0.10566, 0.04013, 0.07135, 0.14715, 0.22880 mm at 180° to 200° every 5° | c03 L204 to L207 | Activity 2 More, state sentence |
| C03-F18 | Flat face, base 19.999 and 20.001 mm | Least σ −0.001000000000001 (turns back) and +0.001000000000001 mm/rad (follows) | c03 L208, L209 | Boundary on both sides |
| C03-F19 | Roller in line, base 30, lift 20; 120° SHM, 60°, 30° SHM, 150°; roller 10 and 8 mm | Roller 10: least σ −9.99999999999994 mm/rad, turns back 180.0° to 183.1781847261055°; drop test 0.0446, 0.0346, 0.1500, 0.0 mm at 180°, 182°, 185°, 190°. Roller 8: least σ 0.3448275862069361 mm/rad, follows | c03 L210 to L216 | Named state `turns-back` for a roller |
| C03-F20 | Chapter C05-W2 brief cam (lift 20; 120 SHM, 60, 60 SHM, 120), flat face, base 30 | Held off 3.5410196624968484 mm at 216°; least σ −40.00000000000005 mm/rad; turns back 180.0° to 200.00000000000003° | c03 L217 to L219; ch04 L336 to L339 (two independent drop tests) | Cross-check with the chapter; C05 hand-over |
| C03-F21 | C03-P101 | Points 47.0, 55.48528137423857, 38.51471862576144 mm from O at 60°, 210°, 270° clockwise; three slips rejected by the CG3 marking | c03 L222 to L225 | Assessment LO1 |
| C03-F22 | C03-P102 | 49.19183588453085 mm (band 0.5119); 49.838105077246034 mm (band 0.5184); slips 50.0 and 50.64 rejected | c03 L226 to L228 | Assessment LO1 |
| C03-F23 | C03-P103 | At 45°: A 46.0, B 35.098546568267594, C 34.0, D 25.0 mm; B and C differ by up to 1.1533384456193507 mm | c03 L229 to L231 | Assessment LO2 |
| C03-F24 | C03-P104 | 37.96214381207057 mm (band 0.3996); 6.257575811166469° off the station line; slip 37.0 rejected | c03 L232 to L234 | Assessment LO2 |
| C03-F25 | C03-P105 | 24.625122685543364° at 50°; 15.32465886708033° at 25°; three slips each rejected; peaks 24.985718077651523° at 45.902°, 17.023866184995764° at 207.691° | c03 L235 to L239 | Assessment LO3 |
| C03-F26 | C03-P106 | 25.0587811045183° at 200°; low dwell 11.536959032815489°; in line 16.699244233993618°; the two accepted approximations 24.70243022777131° and 11.309932474020215° | c03 L240 to L247 | Assessment LO3; answer-rule edge (FC-7) |
| C03-F27 | C03-P107, base 55; then base 40 | 17.999999999999996 mm, 31.51267873219528 mm, width 49.512678732195276 mm; least ρ 4.006915450069016 mm at 180.66°, follows. Base 40: least σ −10.993084549930975 mm/rad, turns back 173.3201287695036° to 188.08050897502974° | c03 L248 to L258 | Assessment LO4 |
| C03-F28 | C03-P108 | ρ just after 150°: −37.999999999999986 mm; turns back 150.0° to 170.60711908649003°; base must exceed 62.999999999999986 mm | c03 L259 to L263 | Assessment LO4 |
| C03-F29 | Property: roller cam is Rr from the pitch curve at every degree | Largest error 5.204170427930421e-18 m | c03 L267 | Envelope property |
| C03-F30 | Seam: the profile at 0° and 360° | (0.0, 30.0) and (−7.3e-15, 30.0) mm | c03 L268 | Seam |
| C03-F31 | Property: dwell pressure angle with offset ±5 mm | ∓7.180755781458282° = atan(−e/d) | c03 L269, L270 | Symmetry |
| C03-F32 | Joins of the preset, 1e-9 rad either side | φ continuous (differences below 6e-8°); σ 30 → 35.625, 46.25 → 50, 50 → 43.333…, 40 → 30 mm/rad at 0°, 120°, 180°, 270° | c03 L271 to L274 | One-sided values (finding C03-R14) |
| C03-F33 | Flat face base 30, joins | ρ 30 → 52.5, 27.5 → 50, 50 → 10, 70 → 30 mm at 0°, 120°, 180°, 270° | c03 L275 to L278 | One-sided values |
| C03-F34 | Invalid and boundary inputs (17 cases) | As printed: `unknown-key`, `unknown-follower`, `base-range` (4 and 201 mm), valid at 5 mm, `roller-range` (0.5 mm), valid at 1 mm, valid at e = 39.999 mm, `offset-too-large` at ±40 mm, `not-a-number`, `unsupported` `velocity-step-needs-knife-edge` (roller and flat face with UV), valid knife edge with UV, valid flat face with e 50 mm, `missing-key` | c03 L281 to L297 (rules restated in `validate()`) | 2.6, 2.8 |
| C03-F35 | Domain extremes: knife edge base 5, e 4.9, lift 100, rise 10 SHM, return 340 CYC; roller base 200, roller 100, lift 1, rise 340 CYC, return 10 P345 | Largest φ 89.34392529467328° (rise), 79.42407947710096° (return), finite; least σ 137.97972703844897 mm/rad, follows | c03 L298 to L300 | Domain corners |
| C03-F36 | Drawing chord error, preset roller cam at 1° | 0.0027498502004677113 mm | c03 L55 | Sampling bound (2.9) |
| C03-F37 | Frame: inversion and start height | R(θ) applied to the cam-frame point returns the ground point (8.7e-19 m); e = 5: start height 39.68626966596886 mm | c03 L6, L7 | Frame (2.2) |
| C03-F39 | Radius of curvature of the pitch curve: the preset, the C05 brief cam, the C03-P003 cam, a cycloidal knife edge | Smallest convex radius 36 mm at 180° (preset), 24 mm at 180° (brief), 33 mm at 300° (P003), 31.610820401744206 mm at 203.79798835862715° (cycloidal); A against a circle through three pitch points, 4.6e-7 relative | c03 L318 to L355 | Output `leastPitchCurveRadius` (C03-Q1) |
| C03-F40 | The preset roller cam at every whole degree | 360 cam-frame points | c03 L356 to L416 | The profile C02's static illustration and the lesson figures are drawn from |
| C03-F41 | C03-P009: roller base 35, roller 10, in line; θ = 40°, s = 8 mm, s′ = 20 mm/rad | Trace point height 53.00 mm; touching point (3.5305725243424235, 43.643982810492574) mm fixed axes, (30.75838685125799, 31.163822233810993) mm cam axes, 43.78655247804071 mm from O | c03 L442 to L445 | Practice case |
| C03-F38 | Two-method agreement and chapter digits | The twelve figures of c03 L303 to L314; 249 of 249 cited chapter values print the same digits | c03 L302 to L317 | Evidence of 2.9 |

Coverage of the template's categories: ordinary and source-style C03-F1, C03-F6, C03-F10 to C03-F15, C03-F21 to C03-F28 (new numbers, no source); independently derived nominal C03-F0, C03-F1, C03-F2, C03-F6, C03-F7; limit and zero C03-F16, C03-F18, C03-F35, and e = 0 throughout; invalid cross-field C03-F34 (`offset-too-large`, `velocity-step-needs-knife-edge`, `missing-key`); singular and event C03-F12 (pressure-angle jumps), C03-F15, C03-F32, C03-F33; seam C03-F30; symmetry and property C03-F5, C03-F8, C03-F29, C03-F31; named states C03-F14 to C03-F20; grid convergence: not applicable (closed form), replaced by the sampling bound C03-F36; exact against approximate: the drop test (B2) against the closed form, C03-F14, C03-F17, C03-F19, C03-F20, C03-F38; branch: none (one cam point per θ).

### 5.2 Properties and browser scenarios (for T2/T3; none executed)

Model tests at T2: every fixture of 5.1; property tests over 3600 cam angles for each follower, e ∈ {−15, −5, 0, 5, 15} mm and every law pair allowed by 2.6: the roller cam is exactly Rr from the pitch curve; the pitch point turned forward by θ is the ground trace point; φ = atan2(s′ − e, d + s) equals the direction of the numeric tangent of the pitch curve; a flat face's cam does not depend on e; the flat-face pressure angle is zero; σ has the sign of the numeric travel along the drawn profile; the verdict is `turns-back` exactly when some σ < 0 and the drop test is then held off somewhere; mirroring the program and e together mirrors the cam; no output is NaN or a fabricated zero; `contactOffset` and `flatRadius` are absent for knife edge and roller. Sentence tests: every number in a sentence of 2.8 and 3.3 equals the model's value formatted by 2.7. Construction tests: each tool's result against the exact geometry; the marking of 3.6 accepts the expected point and rejects each slip of C03-F21. Browser scenarios at T3: entry state, the three activities, Hold the cam, the tip choice, the three base circles of activity 2 More with their sentences, the follower-line choice, each invalid sentence of 2.8 and its recovery, the construction by keyboard alone, JSON and CSV export and re-import, at 320, 768 and 1280 px.

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.5). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability

| Objective | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C03-C1, C03-C2, C03-C3 | C03-A001 | C03-P001, C03-P005; C03-P003, C03-P004 | C03-P101, C03-P102 | C03-F0, C03-F1, C03-F9 to C03-F12, C03-F21, C03-F22, C03-F30, C03-F37 |
| LO2 | C03-C4 | C03-A002 | C03-P001, C03-P002; C03-P003, C03-P006, C03-P009 | C03-P103, C03-P104 | C03-F1, C03-F3, C03-F5, C03-F6, C03-F8, C03-F23, C03-F24, C03-F29, C03-F36, C03-F41 |
| LO3 | C03-C5 | C03-A003 | C03-P001, C03-P005; C03-P003, C03-P004 | C03-P105, C03-P106 | C03-F2, C03-F4, C03-F9 to C03-F12, C03-F25, C03-F26, C03-F31, C03-F32 |
| LO4 | C03-C6 | C03-A002 (More) | C03-P002, C03-P007; C03-P006, C03-P008 | C03-P107, C03-P108 | C03-F6, C03-F7, C03-F8, C03-F13 to C03-F20, C03-F27, C03-F28, C03-F33 |

Distinct numerical methods and their cases (master L2): in-line pitch point, worked C03-P001, practice C03-P004; offset pitch point, worked C03-P005, practice C03-P003; roller touching point, worked C03-P001 steps 6 and 7, practice C03-P009; pressure angle in line, worked C03-P001, practice C03-P004; with offset, worked C03-P005, practice C03-P003; flat-face offset and width, worked C03-P002, practice C03-P006; can a flat face follow, worked C03-P007, practice C03-P008.

### 5.5 Reconciliation with the other Cams specifications (revision 0.3)

Searched on 24 December 2026: `grep -n "C03" topics/C0[1245]*/SSOT.md` and the chapter plan.

| ID | Request (where) | Decision | Reason or change |
|---|---|---|---|
| C03-Q1 | C05 2.5, C05-R2 (proposal K1): C03 exports the pitch curve's convex radius, the smallest one and its angle | Adopted | Outputs `pitchCurveRadius` and `leastPitchCurveRadius` (2.7). Named so because `pitchRadius` already means the distance of the pitch point from O in this model; C05 is to use the new name. Fixture C03-F39; two-method check in c03 L318 to L355. No existing output, number or line of the run changes |
| C03-Q2 | C02-Q1: C02 shows the preset cam as a static asset made from C03's reference output | Adopted by C02; C03 supplies the data | The profile at every whole degree, c03 L356 to L416, fixture C03-F40 |
| C03-Q3 | C01-Q3: C01 records C03's use of the cam frame | No change needed | C03-R15 updated |
| C03-Q4 | C04: nothing computed (C04 2.10) | No change | — |

The reference script gained three blocks after its last: the pitch curve's radius (c03 L318 to L355), the preset profile (L356 to L416) and the numbers of the lesson feedback not otherwise printed (L417 to the end). Lines 1 to 317 were byte-identical to revision 0.2's output; the correction C03-T1 below has since changed values on some of them without moving any line, so every citation above stands.

Found while writing the runtime draft (wave 1, 24 December 2026).

| ID | Gap | Settled as |
|---|---|---|
| C03-T1 | The reference read the least s + s″, ρ and σ from a 2000-step grid, and the held-off distance from a polygon of 14 400 chords, so C03-F13, F14, F15, F17, F19, F27 and F35 were not accurate to the tolerance of 2.9 (worst: 7e-8 m in the least ρ of C03-P107, 0.02 degrees in its cam angle). The model, from the roots of the derivatives, found lower minima | The reference now refines each grid minimum by bisection on a central difference, and takes the held-off distance over points of the cam itself with a golden-section refinement, not over chords. Values changed on c03 L135, L136, L160, L195, L207, L216, L253, L254, L257 and L300; no line moved. Fixtures regenerated; 3.4, 5.1 and the manuscript updated (73.6° to 73.7° in C03-P006; no other printed figure of the manuscript changes). No tolerance was loosened |
| C03-T2 | `draft/fixtures.json` gave motion programs in the reference script's own shape, the word "chapter", or free text in C03-F18, F31, F34, F35 and F39, so a model could not be run from them as they stood | `reference/make_fixtures.py` now writes every program as C02 `parametersSI` (2.6) and every case in full. Inputs only; no expected value changed by this. C03-F34 still writes a refusal other than invalid input as "status code" in one string |
| C03-T3 | 2.8 gives range sentences for the learner's fields; 2.6 makes the model's ranges wider and leaves the field ranges to the form | The model's `base-range`, `roller-range` and `offset-range` messages state the model ranges (5 to 200 mm, 1 to 100 mm, 100 mm either side). The form gives the 2.8 sentences with the same codes. A refused program carries C02's code, with its field names prefixed `program.` |
| C03-T4 | 2.7 names states that master S2 does not have (`not-convex`) and gives no diagnostic codes for the two verdicts | `pitchCurveRadius` where not convex has status `unsupported`, reason `not-convex`; at a velocity-step join `singular`, reason `velocity-step-corner`. A run that comes to a point or turns back is `valid` with a diagnostic `sharp-point` or `turns-back` carrying the 2.8 sentence |
| C03-T5 | 2.9 did not say what the query returns at a full turn | θ = 2π returns exactly the answer at θ = 0 (they are one position, 2.2) |
| C03-T6 | The manifest (master S5) requires `estimatedMinutes` as a positive whole number, and a page prints the figure. 1.1 gave no study time; master L1 asks the Introduction for an estimated effort | `topic.ts` and 1.1 carry 45 minutes `[New]`, a labelled planning estimate that has not been measured. This provisionally reverses the earlier position that no figure is recorded before a student test; master U2's rule against an invented duration concerns the approved duration in the title bar. For the owner to confirm or replace |
| C03-T7 | The lesson page asks for an unmarked guess on the Overview; the manuscript Overview has none | The guess of activity 3 is asked there, with the two stroke angles named (provisional) |
| C03-T8 | P007 prints where a resting face is held off the drawn curve; the model had no entry for it, so only the reference and a test could work it out | `flatFaceHeldOff` added to the model, tested against C03-F14. It describes the drawn curve, not a cam that could be made |
| C03-T9 | P006 prints 73.7° for the angle of the least radius; C03-F13 did not hold it | `leastAt` added to C03-F13 by `make_fixtures.py`; no other value changed |
| C03-T10 | P007 printed u = 0.835; cos πu = −13/15 gives u = 0.834 | Corrected in 3.4 and in the manuscript |
| C03-T11 | P105 named two wrong values, 30.2° and 29.8°, that lie within the accepted margin of each other, so the second reply could not be reached | One reply names both mistakes |
| C03-T12 | The lesson form holds hints as one button, mistakes as wrong and right pairs, and one recall question per objective; the shared solved page sets worked and practice problems side by side in ID order, so P009 has no partner | The manuscript text is set in that form; recall questions written from its statements (provisional). The screen shows P009 after the pairs (stage B). Cam angles in the model’s verdict sentences are shown to the nearest degree. P101 is asked as three distances until the construction screen exists |
| C03-T13 | 3.7 asks for circle, line, step, roller-circle and face-line tools, with redo, and for the cam drawn from the learner's circles or lines (K6) | Built under More of activity 2 and of each problem’s cam: the circles and station lines are drawn for the learner (K1, K2), who places each point by distance and direction (K3), with undo, redo and clear; a curve through six or more points (K4); roller circles or face lines at the points (K5); and the cam drawn from them (K6): through the points for a knife edge, the roller radius inside the curve for a roller, and the curve touching the face lines for a flat face, labelled as the learner’s own. The model’s curves appear only on request (revision 0.4). The curve between placed points is carried smoothly from station to station; with twelve exact points it stays within 1.5 mm of the model’s cam (a test holds this) |
| C03-T14 | 3.3 and section 4 ask for a link "Change the motion" to C02's program fields | The lift, the angles and the two laws are fields of "Change the cam" |
| C03-T15 | 3.3 asks for the station table with the turning and held views side by side as two stills, and the equations (5) to (9) in More | Built (revision 0.4): the turning view and the held view as two stills under More of activity 1, and the equations (5) to (9) in words and symbols under More of activity 2 and of each problem’s cam. The table stays one table every 30 degrees |
| C03-T16 | Section 4.1 asks for export (JSON, CSV, printable record), saved learner notes and progress marks | An activity whose action has been done is marked “explored” while the page is open (revision 0.4). Export (JSON, CSV, printable record) and saved learner notes are not built: they need the shared and application work of master E1, left for the qualification stage |
| C03-T17 | The shared solved page shows one practice problem beside each worked example; C03 has five practice and four worked | The fifth practice problem is shown under the page in its own block |
| C03-T18 | Activity 1 did not say whether the cam outline is drawn before the follower is carried round | The cam is drawn from the start; the pitch curve appears as the twelve dots |
| C03-T19 | A dotted stretch of the cam that cannot be followed can be shorter than a millimetre and cannot then be seen | It is also ringed in the error colour |
| C03-T20 | 3.4 and 3.5: each problem opens its exact case in the lab | Built (revision 0.4): a worked example links to its cam at once; a practice problem after a right answer or once its solution is open, and a question after a right answer, because the lab shows what is asked (R28). C03-P009 gives one position and a slope, not a whole motion, so it has no link. The Experiment shows the cam without the guess, with the hold-the-cam control, the construction tools and the pressure angle plot |
| C03-T21 | 3.3: the More of activity 3 gives the table for 10 mm each side | Built (revision 0.4): a table of the largest angles and the two wait angles with the line 10 mm left and 10 mm right, shown with the other pressure angles (after a guess or both strokes). Its values agree with fixture C03-F9 |
| C03-T22 | Section 4: the displacement diagram is ticked every 30°, with its segments named | Built (revision 0.4): ticked every 30°. The shared plot has one axis of numbers, so the four parts and their angle ranges are written under the plot, the one at the cursor marked |
| C03-T23 | Section 4: a sharp point is marked with a small ring, and a jump of the pressure angle with a ring at each end | Built (revision 0.4): a small ring at a sharp point of the cam, and a dot at each end of a jump of the pressure angle on its plot (the shared plot draws filled dots, not hollow rings) |
| C03-T24 | 5.1: C03-F38 | It compares two counts of the reference file with each other and runs no model code; it is a record of the reference scripts' own agreement |
| C03-T25 | 3.6 marks the cam angle of a largest pressure angle to 0.5°, while the Experiment shows the angle to 0.1°, flat over about 5° (C03-P003: 34.9° from 254° to 259°) | Left as specified; a marking question for the owner |
| C03-T26 | Some replies to wrong choices, some explanations and two concept examples are not in the manuscript | Recorded as additions written at build time |
| C03-T27 | The run adapter `run.ts` is used by its test only; the screens call the model through `view.ts`, and the run records the manifest's model API version "0.1.0" beside the model's own "0.1.0-draft" | Left until the run store of section 4.1 is built (C03-T16) |
| C03-T28 | Some view and screen tests compare sentences and cells with values typed into the test | They agree with C03-F3, F7 and F9; left as they are |
| C03-T29 | Some working lines of the written problems only combine printed figures (a sum, a difference, a printed product) | Arithmetic in `content.ts`, not model outputs; `tests/content.test.ts` compares the printed figures with the fixtures and checks that the sums repeat |
| C03-T30 | 3.3: activity 3 opens with an unmarked guess, but More answered it before anything was done (the pressure angle plot and the pressure angles in the table) | In activity 3 they are shown after a guess, or once the cam has been turned through both strokes. The guess stays optional |
| C03-T31 | 3.7: points placed by the learner kept their verdicts when a law, the top wait, the roller or the tip was changed, so they described another cam | The construction starts again whenever anything that shapes the curve changes |
| C03-T32 | 3.4: the practice problem with no worked example was below the row that leads to the assessment | The page is laid out by the topic so that all nine cards come before that row |
| C03-T33 | The sections on the run record gave the solver configuration as empty, while the run adapter records the method name and the C02 version (ruling R35) | Kept: the adapter's snapshot check takes exactly what it records and refuses the empty record, any other key and any other value, so a recorded run replays; a test now holds it, and the sections say what is recorded. The model's own `solve` takes parameters, not a snapshot |

## 6. Findings

Found while writing this file. None changes a number of the chapter plan, C01 or C02; none of them is edited (brief).

| ID | Against | Finding | Disposition here |
|---|---|---|---|
| C03-R1 | Starter section 5 hand-check ("knife-edge dwell base 30 mm gives radius 30 mm"); plan H-03 | Right on the **low** dwell only; on the high dwell the radius is base + lift, 50 mm on the chapter program (c03 L4, L5; ch04 L6) | C03-F0 states the dwell and records both values |
| C03-R2 | Plan 6.3 heading 6 table and the chapter output's C03 block ("pitch rho", ch04 L101, L116, L174, L175) | The C03 tables print the pitch curve's radius of curvature, which CM1 and CD-10 give to C05 | C03 neither teaches nor shows pitch curvature; its screens use σ and the flat face's ρ. From revision 0.3 the model exports the radius as a number for C05 (2.7, C03-Q1). The chapter's C03 block may move that column to C05 |
| C03-R3 | Plan CM1 (C05 owns "flat-face tests") against 6.3 heading 5 (C03 computes Rb + s + s″) and LO4 (face width only) | Whether a flat face can follow at all is split between the two topics, and the plan's LO4 does not ask for it although the brief's named state needs it | C03 owns ρ, the verdict, the intervals and `flatFaceBaseLimit` as information (LO4 extended); C05 owns designing to a limit and the searches (2.10) |
| C03-R4 | Plan CG2 tool list | No tool draws a line at right angles to another line, which the flat face's face lines need (and a normal, if a pressure angle were measured) | Added "line through a point at right angles to a line" and an ungraded measuring tool (3.7) |
| C03-R5 | Plan CG3 ("a measured pressure angle within 2°") | Measuring the pressure angle on a drawing needs the normal to a learner-drawn curve, which the tools cannot give exactly | The pressure angle is calculated (LO3) and marked by the answer rule (3.6); CG3's measured-angle band is not used |
| C03-R6 | Plan section 6 (two worked and two practice per topic) and master L2 | The offset construction has only a practice case (P1); the turn-back has no case; the flat face has no practice case | Added C03-P005 to C03-P008 (worked and practice per method, 5.4) |
| C03-R7 | Plan CG3 marking bands | 3 percent of the lift is 0.6 mm on the preset, while 2° at 50 mm is 1.7 mm: the bands are unequal in length. For an offset station the point is not on a line through O, so "direction" must be measured from O to the expected point, not along a station line | 3.6 measures distance and direction from O to the expected point; the bands are kept as proposed for FC-7 |
| C03-R8 | Plan 6.3 (silent) and master S2 | A uniform-velocity stroke gives the pitch curve a corner at each end. A roller there needs an arc about the corner, and a flat face cannot follow at all (its touching point would jump by h/β) | Model version 0.1 declares the pair `unsupported` with its own sentence (2.6, 2.8, C03-F34); a knife edge is supported (C03-F12) |
| C03-R9 | C02 SSOT finding C02-R10 | C02 cannot draw the cam of its program: C02 owns no geometry, and importing C03 would make a cycle (C03 consumes C02) | Proposal in 2.10 item 5: C02 shows the preset cam as a static, labelled asset generated from C03's reference output; other programs show the follower alone. No runtime edge from C02 to C03. Adopted by C02 revision 0.3 (C02 SSOT 5.5) |
| C03-R10 | Plan CC3 ("e > 0 lowers the rise pressure angle") and heading 4 (e) | True up to a point. On the chapter cam the rise peak falls from 17.0° (in line) to 11.5° (5 mm right) and rises again to 14.5° (10 mm right, now at the start of the rise, where the dwell value takes over) (c03 L60 to L62) | C03-C5, misconception (e) and C03-P005 say so |
| C03-R11 | Plan 6.3 heading 5 | tan φ = (s′ − e)/(d + s) is given without a sign convention for φ | 2.2 defines it (counter-clockwise from the line of travel; positive leans left); learners see size and side in words |
| C03-R12 | Plan 6.3 heading 5 ("The offset does not enter") | True of the cam and of the touching point measured from O, but the touching point measured from the stem shifts by −e (8 mm right and 27 mm left for 7 mm, against 15 and 20 in line), so where the face sits on its stem depends on e; the width does not (c03 L53, L54) | 2.5 states both; C03-F8 |
| C03-R13 | Plan CM2 (grid plus golden-section search) | For C03 the largest pressure angle and the turn-back limits are roots of closed-form expressions; a golden search is only an independent check (B1) | 2.9 uses bounded root finding on the closed form; no golden search in the application |
| C03-R14 | Plan CC7 and CP4 (one-sided values at joins) | At acceleration-step joins σ and the flat face's ρ jump (50 → 10 mm at 180° on the chapter cam, C03-F33), and a turn-back interval can begin or end exactly at a join (C03-F15) | 2.5, 2.7: one-sided values for σ, ρ and, for a knife edge on UV, φ |
| C03-R15 | C01 SSOT 2.9 (candidate consumers "C03 and C04 (names, trace point, Rp = Rb + Rr)") and C01-R4 | C03 also relies on C01's cam frame (a ground point turned clockwise by θ) and on the flat face's trace point being the face point on the follower's line; C01's activity wording fixed in C01-R4 is consistent with C03-F3 | Adopted by C01 revision 0.3 (C01 SSOT 5.5); C03 cites C01 as prose and imports nothing (1.1) |
| C03-R16 | Plan CD-4 and C02's program | The C02 program carries a cam speed, but no C03 output depends on speed | `camSpeed` passes through and is recorded; C03 shows no time and no speed (2.6, 4) |

## 7. Working decisions awaiting the owner

The owner's direction of 22 December 2026 is to proceed on the plan's recommendations and ratify afterwards. Each decision below is used as recommended; reversing one is a local edit at the places named.

| Decision | Recommendation used | Where this file relies on it | If reversed |
|---|---|---|---|
| CD-1 (Cams is Chapter 4, `chapters/CH04-cams/`) | Yes | Paths in the header and every "ch04 Lnn" citation | Rename the paths |
| CD-2 (Chapter 1 rules X1 to X10, V1 to V8 apply) | Yes | 3.3, 3.2, 4 | Replace with master L1/L2 Guided and Explore modes in 3.3 and 4 |
| **CD-3** (cam counter-clockwise; stations stepped clockwise; e > 0 to the right) | Yes | 2.2 and every signed value: pressure angles, contact offsets, the offset table, the construction steps | Mirror the frame: every sign of φ and e and every station direction flips; sizes do not change; re-run c03_reference.py with the mirrored convention |
| **CD-5** (the chapter cam as the preset shared by C02 to C05) | Yes | 2.6 defaults; 3.1 figure; 3.3; C03-P001, C03-P002, C03-P005; C03-F1 to C03-F10, C03-F16 to C03-F18 | Replace the preset in 2.6 and re-run blocks 2, 3 and 5 of the script; activity sentences are templates |
| CD-8 (no Plant visit for now) | Not now | 3, 4: one surface, `2d-only` | Add a station section and its U7 policy |
| CD-9 (displacement diagram shown with the cam on entry) | Yes | 3.3 entry state, 4 layout | Start with the cam only; activity sentences unchanged |
| **CD-10** (no pressure-angle limit line before C05) | Yes | 4 pressure-angle plot (no limit line); 1.4 exclusions; C03-P003 solution's pointer to C05 | Add the limit line to the plot and one sentence to C03-C5 |
| Chapter rules CC1 to CC3, CC6, CC8, CF1 to CF4, CP1, CP2, CG1, CM1, CM3, CM4, CV1 (proposals for the chapter SSOT, step CB-2) | Adopted as proposed, except CG2 (C03-R4: two tools added), CG3 (C03-R5, C03-R7), CM2 (C03-R13) | 2.2, 2.5 to 2.9, 3.3, 3.6, 3.7, 4 | Edit the clause that cites the rule |
| Model scope of this file (not a plan decision): uniform velocity with roller or flat face `unsupported` (C03-R8); learner field ranges of 2.6; the answer rule and construction bands of 3.6 | Proposed here | 2.6, 2.8, 3.6 | Edit those rows; re-run block 8 of the script |

Not relied on: CD-4 (speed: C03 depends on angle only, C03-R16), CD-6 (disc cam, C01 only), CD-7 (the 3-4-5 polynomial is accepted from C02 if C02 offers it, and used only in the domain-corner fixture C03-F35), CD-11 (recording starter checks: this rewrite records C03's as C03-F0 under the brief).

Faculty items this file depends on (not owner decisions): FC-1 (names: pitch curve, prime circle, pressure angle, offset, face width), FC-2 (the inversion as the taught method), FC-4 (no pressure-angle limit quoted in C03), FC-5 (problems against the notes), FC-7 (stations every 30°, the answer rule and the construction marking of 3.6, including the two accepted approximations of C03-P106), FC-9 (contact assumed, C03-C7), FC-10 (every `[Memory]` statement and draft sentence, including the envelope statements of 2.5 and the application of 1.3).

## 8. Implementation and readiness

Later approved T2 files only, in this directory: `topic.ts`, `lesson.ts`, `model.ts` (`c03-translating-cam`, consuming `c02-motion-program`), `Lab.tsx`, original assets, `tests/` with a reference JSON regenerated from `reference/c03_reference.py` and `chapters/CH04-cams/reference/ch04_reference.py`. The construction tools of 3.7 start in this topic on the existing `src/shared/construction` relations (parallel, perpendicular, crossing) and are extracted only on actual reuse by C04 (master A3). No shared contract changes and no new dependency. C02's static cam asset (2.10 item 5) is a C02 file made from this topic's reference output, added only in C02's own approved cycle.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft for scope review. Numbers were computed by two scripts with independent methods (2.9); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | T0 BLOCKED: no notes or textbook were available (1.5). Faculty items of section 7; rights of the application example `[Memory]` |
| Scientific and content tests | BLOCKED | Run on 24 December 2026 (draft build, preview only): model, run adapter, view and content tests of this folder. No screen or browser test exists; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Draft screens run in Chromium only, on a local preview build (24 December 2026). No other browser, no screen reader check, no usability or faculty review |
| Performance/security/export | BLOCKED | Not executed |
| Phase B (lesson manuscript and fixture data) | Drafted | Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", relayed by the coordinating session as the go-ahead for Phase B. That is not an item-by-item scope review, a source check or a faculty approval: T0 and every gate here stay BLOCKED |
| Candidate approval and release smoke | BLOCKED | Not deployed; the draft manifest is in no build. C02 (its model) must be approved first, since C03 consumes it (master Q3) |

Executed for this file `[Run]`, 22 December 2026, Windows 11, Python 3.11.9: `py -3.11 -B c03_reference.py > c03_reference_output.txt` in `reference/`, exit code 0; a second run gave a byte-identical file (line-feed endings); 249 of 249 cited chapter values print the same digits (c03 L317); every slip of 3.5 listed in the script lies outside its answer rule (c03 L264). The chapter output was read, not re-run. Not run: `npm ci`, `npm test`, any build, any browser test, any GitHub Action.

Executed for revision 0.3 `[Run]`, 24 December 2026, same machine: `py -3.11 -B c03_reference.py > c03_reference_output.txt`, exit code 0; lines 1 to 317 identical to revision 0.2's output. `py -3.11 -B make_fixtures.py` re-runs the reference script, refuses to write unless it reproduces the committed output byte for byte, and writes `draft/fixtures.json` (C03-F0 to C03-F40, SI; every expected number found on the cited lines for 40 of the 41, the exception being C03-F34, whose inputs the output does not print); a second run gave a byte-identical file, which parses as strict JSON. A content check found 69 of 69 answers and 21 of 21 numeric slips of `draft/content.md` in the c03 and ch04 outputs; 36 blocks, all IDs unique.

**Runtime draft, wave 1** `[Run]`, 24 December 2026: on the owner's instruction of that day, read as scope approval for a draft-labelled, preview-only build, the model `model.ts` (which queries C02's model), a draft manifest `topic.ts`, an empty `Lab.tsx` and `tests/model.test.ts` were written. It approves no content, source or right: the topic stays `draft` and T0 stays BLOCKED.

**Runtime draft, wave 2 stage A** `[Run]`, 24 December 2026: `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests were written from the manuscript (rows C03-T7 to C03-T12). `Lab.tsx` stays empty: no screen exists. T0 and every readiness gate stay BLOCKED.

**Runtime draft, wave 2 stage B** `[Run]`, 24 December 2026: the six screens (`Lab.tsx`, `TryProfile.tsx`, `Rig.tsx`, `Construct.tsx`, `Figures.tsx`) with `tests/rig.test.tsx` and `tests/e2e` were built. The browser tests ran in Chromium on a local preview build that admitted the topic, C01 and C02 in the working copy only; the committed admission list is unchanged. The topic stays `draft`, and T0 and every gate stay BLOCKED.

**Audit repairs** `[Run]`, 28 December 2026: the model gives the normal's length, the angle of the touching point and a roller's touching point from one position and slope, and the written problems take their printed values from it; the flat face no longer stops activity 3; a roller cam that turns back says so, is labelled and hides the follower there; practice problems sit beside their worked partners. Rows C03-T20 to C03-T29.

**Runtime draft, wave 3** `[Run]`, 29 December 2026: the parts named in 5.5 as built in revision 0.4 were added to the screens, with tests in `tests/view.test.ts`, `tests/rig.test.tsx` and `tests/e2e`. Unit tests, lint, type check, the generator in both modes, and the topic’s browser tests and the two sweeps in Chromium on a local preview build were run. The topic stays `draft`; nothing is approved.

**Load time** `[Run]`, 29 December 2026 (revision 0.7): nothing that asks the model about a written problem runs when the lesson loads. The worked and practice problems are built when the Solved page is first shown, the questions when the Assessment is, the Concepts and Recap texts when first read and each lesson drawing when first drawn. `solutionOf` keeps its recent answers. A card’s name in the Experiment comes from the order of the cards, checked against the problems by a test. Chromium, a local preview build, the median of three fresh loads, time until the page’s content shows, at normal speed and with the processor slowed 4x. The Experiment: 0.47 s and 2.32 s before, 0.41 s and 0.81 s after. At 4x the Concepts page takes 1.00 s, Solved 1.34 s and Assessment 1.04 s. The written problems, replies, lesson texts, captions and card names were compared as text before and after and are identical; no search was made coarser.

**Audit repairs, wave 3** `[Run]`, 30 December 2026 (revision 0.8): the learner’s own construction is now worked out in the model (`camFromPoints`, `faceThrough`, `faceEnvelope`, and `rollerInside`, which `rollerContact` also uses), because the offset of a pitch curve and the envelope of a flat face are this topic’s method; the view only calls it, and a model test holds it within 1.5 mm of the model’s cam from twelve exact points for each follower. The parts of the turn under the diagram are the motion model’s segments, and the sides offered in the table are those the model accepts. A tip choice that the law of the rise or return does not allow keeps the cam on the page and gives the model’s reason (before, the view threw while drawing). The still drawings under More let a finger scroll the page. In a problem’s case the heading stops naming the card once the cam differs from it.

**Change log.** Revision 0.1-authoring: starter. Revision 0.2 (22 December 2026): rewritten to the topic template from the chapter plan draft 1.0, section 6.3, and the C01 and C02 SSOTs revision 0.2. Replaced: sections 1 to 6 of the starter. Kept: prerequisites C01 and C02, the `2d-only` proposal, the ownership "translating envelope; consume motion laws" (made explicit in 2.10), the starter's hand-check as C03-F0 with its dwell stated, the critical boundaries (offset, envelope cusp as `sharp-point` and `turns-back`; undercut and flat-face design left to C05), the stable ID patterns. New: four objectives with mapping; the inversion, tangent, normal, pressure angle, the three profiles and the travel rate with derivations; the signed model with its states and exact sentences; three activities; eight solved problems and eight assessment items with their slips; the construction contract; 39 fixtures; 16 findings; `reference/c03_reference.py` and its output. Revision 0.3 (24 December 2026, Phase B on the owner's instruction of that day): reconciled with the other Cams specifications (5.5: the pitch curve's radius of curvature added for C05); content block IDs added (1.1, section 3); fixtures C03-F39 and C03-F40; `draft/content.md`, `draft/fixtures.json` and `reference/make_fixtures.py` written; three blocks appended to the reference run; the Phase B row and run record added to section 8. Repairs after an independent audit of the manuscript (24 December 2026, still revision 0.3): the hold-off of a face on the drawn curve of C03-P007 given over its whole range (53.1° to 94.8° and 115.2° to 156.9°, largest 0.25 mm, replacing the largest of seven sampled angles); the touching point shown in fixed and in cam axes; practice problem C03-P009 and fixture C03-F41; the side offset of a flat face stated as s′ − e; C03-P106 and C03-P107 restated in full; s″ given in mm/rad²; a block of output added at the end of the reference run (c03 L425 to L445, earlier lines unchanged); `draft/fixtures.json` moved to the key names shared by C01 to C05. Runtime draft wave 1 (24 December 2026): the reference refines its grid minima and drop test (C03-T1), the fixtures carry full inputs (C03-T2), 2.9 and the values of 3.4 and 5.1 updated, and C03-T1 to C03-T6 recorded. Run record (28 December 2026): the sections say what a recorded run holds (C03-T33); a round-trip test added. No number changed. Revision 0.4 (29 December 2026): built the parts of sections 3 and 4 that revision 0.3 recorded as not built (5.5: C03-T13 K5, K6 and redo, T15, T16 marks, T20 to T23). No model, fixture or manuscript value changed. Revision 0.5 (29 December 2026): a press on the cam drawing of the Experiment no longer starts a text selection, which in WebKit could stop a later drag; a browser test drags the cam four times in a row. No model, fixture or manuscript value changed. Revision 0.6 (29 December 2026): a drag on the cam drawing is measured from inside its border (the drawing's own screen matrix), so the cam turns by the angle the pointer sweeps about O; a browser test checks that angle from whole-pixel positions. No model, fixture or manuscript value changed.
