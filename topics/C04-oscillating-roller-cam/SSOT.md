# C04 — Oscillating roller cam

Revision 0.9 | 30 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: topic specification complete for scope review; not reviewed, not approved; this file by itself authorises no code, and the preview-only draft model of section 8 was written on the owner's instruction of 24 December 2026)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) | Chapter: no chapter SSOT exists for the Cams family; the companion is `chapters/CH04-cams/MASTER_PLAN.md` draft 1.0 (22 December 2026, non-normative) | Upstream: `topics/C01-cam-follower-basics/SSOT.md` revision 0.2 (draft), `topics/C02-follower-motion-laws/SSOT.md` revision 0.2 (draft); pattern `topics/C03-translating-cam-profiles/SSOT.md` revision 0.2 (draft) | Baseline: branch `claude/content-c04` cut from `claude/content-c03` at `76aa1f6` | Reviewer: pending

Sole topic SSOT for C04. It replaces the starter (revision 0.1-authoring, which cited master v0.9). Master rules are referred to by ID (P, A, L, U, S, E, D, Q) and are not copied. Chapter-plan rules (CN, CC, CF, CP, CG, CM, CV), owner decisions (CD) and faculty items (FC) are those of `chapters/CH04-cams/MASTER_PLAN.md`; they are proposals until a chapter SSOT is written (plan step CB-2), and the ones this file relies on are listed in section 7. C01's, C02's and C03's rules and IDs are those of their SSOTs, revision 0.2.

Evidence tags, as in the chapter plan: `[Derived]` computed by a reference script that shares no code with the application; `[Memory]` recalled from standard Theory of Machines teaching with no book open, a **proposal that needs faculty review** (FC-10); `[New]` proposed here, in no source. Every number in this file is `[Derived]` unless tagged, and each one cites its line in one of two outputs:

- **ch04 Lnn**: line nn of `chapters/CH04-cams/reference/ch04_reference_output.txt` (the chapter run).
- **c04 Lnn**: line nn of `topics/C04-oscillating-roller-cam/reference/c04_reference_output.txt` (this topic's run, `c04_reference.py`, added because the chapter output prints four to six figures and holds only four of this topic's eight cases; it also confirms that the 306 chapter values it checks print the same digits, c04 L203).

No lecture notes or textbook were available; source intake (T0) is **BLOCKED** (1.5). Sentences in quotation marks in sections 2.8, 3 and 4 are draft `[New]` learner wording; faculty may change every one.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | C04 Oscillating roller cam; family Cams (proposed Chapter 4, CD-1); fourth topic of the family |
| Prerequisites | C01 Cam/follower basics and C02 Follower motion laws (the starter's proposal, kept; plan CM1). C03 is not a prerequisite: the inversion is taught again here for a swinging follower, and C03's model is not used. No other edge is proposed |
| Model-owner dependencies | **C02** (computed), through the candidate edge E1 of 2.4: C04 queries `c02-motion-program` with the swing's stroke angles and laws and multiplies its lift-free `shape` outputs by the swing amplitude (and, for rates, by the cam speed). No law is re-derived. **C01** (vocabulary and definitions only, as prose): base circle, prime circle, trace point (the roller's centre), pitch curve, cam profile, Rp = Rb + Rr, the cam frame (C01 SSOT 2.2, 2.9 item 3). No C01 function is imported. C04 owns the items of 2.10; the consumers named there are candidates, not frozen edges |
| Required prior skills | The cosine rule; turning a point about another point by an angle; arc length = radius × angle in radians; C02's s, s′, s″ and v, a at a declared speed |
| Duration | 45 minutes of study `[New]`: a planning estimate that has not been measured, not the approved duration of the title bar (master U2); for the owner to confirm or replace (C04-T6) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Difficulty | Intermediate to advanced |
| Stable IDs | Concepts blocks C04-C1 to C04-C7 (local subsection IDs, master U1); construction steps C04-K1 to C04-K6; activities C04-A001 to C04-A003; solved problems C04-P001 to C04-P008; assessment items C04-P101 to C04-P108; fixtures C04-F0 to C04-F38; findings C04-R1 to C04-R17. The chapter plan's case names are kept as aliases (3.4) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment items | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | From the pivot distance, arm length and prime radius find the arm's starting direction; from a swing find where the roller's centre is, how far it is from the cam centre and how far it has travelled along its arc; and give the arm's angular velocity and acceleration at a declared cam speed | C04-C1, C04-C2 | C04-A001 | C04-P001, C04-P002 (worked); C04-P004, C04-P003 (practice) | C04-P101, C04-P102 | C04-F0, C04-F1, C04-F4, C04-F6, C04-F7, C04-F9 to C04-F12, C04-F22, C04-F23, C04-F37 |
| LO2 | Build the pitch curve by carrying the pivot round its circle against the rotation and striking the arm's arc at each station; move in by the roller radius along the normal for the cam; and say from the pitch curve's smallest convex radius whether the roller can follow | C04-C3, C04-C4 | C04-A002 | C04-P001 (worked); C04-P003 (practice) | C04-P103, C04-P104 | C04-F1, C04-F3, C04-F5, C04-F10, C04-F17 to C04-F20, C04-F24, C04-F25, C04-F30, C04-F31 |
| LO3 | Calculate the pressure angle of the swinging roller (between the push on the roller and the way its centre can move, at right angles to the arm) at a stated cam angle; read where it is largest; compare rise with return and one direction of turning with the other; and give its value on a dwell | C04-C5 | C04-A003 | C04-P001, C04-P005 (worked); C04-P003, C04-P006 (practice) | C04-P105, C04-P106 | C04-F2, C04-F8, C04-F10, C04-F13, C04-F14, C04-F26, C04-F27, C04-F32 to C04-F34 |
| LO4 | Set out a swing sequence that meets a stated arc travel and a stated limit on pressure angle, by checking offered swings or stroke angles | C04-C6 | C04-A003 (More) | C04-P007 (worked); C04-P008 (practice) | C04-P107, C04-P108 | C04-F15, C04-F16, C04-F21, C04-F28, C04-F29 |

Each objective has learning content, an Experiment activity, a worked and a practice case and two unseen assessment items (master L1, L2). LO2 is a graded learner construction (master L3; 3.7). LO4 is the starter's driving task ("Design a prescribed oscillation sequence") kept inside C04 by checking offered candidates; searching for the best design is C05's (finding C04-R7).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | A swinging arm on a cam rocks a gripper, a valve rocker or a feeder finger through a set angle and back `[Memory]` (faculty item FC-10) |
| Driving question | "The follower now swings on a pivot. Is the cam the same shape, and does it matter which way the cam turns?" (plan 6.4 heading 2) |
| Answer the topic reaches | "No: the roller's centre moves on an arc about the pivot, not along a radius, so the cam is built by carrying the pivot round and striking the arm's arc at each station. And yes: on the chapter cam the largest pressure angle is 12.6° on the rise and 27.4° on the return when it turns counter-clockwise, 22.9° and 17.7° when it turns clockwise." (c04 L27, L28, L36, L37) |
| Transfer goal | C05 tests both kinds of cam: it takes C04's pitch curve, pressure angle and pitch radius and asks whether the cam can work and how to change it (2.10) |
| Weak-learner scaffolds | One program (the chapter cam, CD-5) in every activity and the first worked cases; a layout whose start is a right triangle (40, 75, 85 mm), so the push is square to the arm at the start (c04 L30); the held-cam view shown once before any construction (CF4); stations every 30° with their numbers; one dot ties the cam and the swing diagram (CF3); four curves in four line styles (CF2); equal scales and a scale bar (CF1); the learner places points and the application draws only what it says it draws (CG2); progressive hints in Solved problems; free retry in Assessment |

Likely misconceptions (draft, `[Memory]`; plan 6.4 heading 4, with (f) and (g) added `[New]`):

| ID | Misconception | Where it is corrected |
|---|---|---|
| (a) | A swinging follower is a sliding follower with a hinge, so the cam is the same | C04-C1, C04-C3, C04-A002, C04-P001 |
| (b) | The roller's centre moves along a radius of the cam (it moves on an arc about the pivot; it gains 19.47 mm in radius while it travels 19.63 mm along its arc) | C04-C2, C04-A001, C04-P001, C04-P102 |
| (c) | The pressure angle is measured from the arm (it is measured from the line at right angles to the arm, the way the roller's centre can move) | C04-C5, C04-P105 |
| (d) | The direction of rotation does not matter | C04-C5, C04-A003, C04-P005, C04-P106 |
| (e) | On a dwell the pressure angle is zero (12.5° on the chapter cam's top dwell) | C04-C5, C04-P001 step 6, C04-P106 |
| (f) | The roller cam is the pitch curve moved in by the roller radius along each radius (it is moved in along the normal) `[New]` | C04-C4, C04-P104 |
| (g) | Any swing program can be drawn as a cam for any roller (where the pitch curve bends round more tightly than the roller, the cam turns back on itself) `[New]` | C04-C4, C04-A002 More, C04-P104 |

### 1.4 Scope and exclusions

In scope: the layout of a swinging roller follower (pivot, arm, roller, prime circle) and its starting direction; the swing program from C02's laws; the roller centre, its distance from the cam centre and its arc travel; the inversion (hold the cam, carry the pivot round); the pitch curve and the roller cam, for a cam turning counter-clockwise and, as a what-if, clockwise; the pressure angle and its largest value on each stroke; the pitch curve's radius of curvature, the cam's radius and the named states "the cam turns back on itself" and "the cam comes to a sharp point"; the follower's angular velocity and acceleration at a declared cam speed; the learner-built construction (3.7); checking offered swing sequences against a stated arc travel and pressure-angle limit.

Excluded, and why:

| Excluded | Why | Where it is taught |
|---|---|---|
| Undercutting as a design test across both kinds of follower, the smallest base circle or largest roller that meets a limit, searches for a design, a pressure-angle limit line | One owner per equation set (plan CM1, CD-10) | C05 |
| Translating followers | Different geometry | C03 |
| Knife-edge or flat-faced swinging followers | The catalogue's C04 row is a roller follower; a flat-faced swinging arm needs another envelope family `[New]` | Not planned |
| A pivot to the right of the cam or a roller below the line of centres | One layout (plan CC4, CD-3); the mirror image gives the same sizes | Not planned |
| Roller with a law whose velocity jumps (uniform velocity) | Corners in the pitch curve; the envelope formulas do not hold there (finding C04-R11) | Not planned |
| Whether the arm's own body clears the cam | Geometry of the arm's shape is not modelled; only the pivot is kept outside the cam (2.6, finding C04-R12) | Not planned |
| Forces, springs, torque on the arm, contact stress, the roller leaving the cam | Geometry and kinematics only; contact is assumed (CC8) | Not in the Cams family |

### 1.5 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every problem and item in this file uses new numbers; each answer is `[Derived]` and classified **replaced** (there is no source answer to retain or correct) |

T0 stays BLOCKED until faculty supply the lecture notes (the "N" source of `TOPICS.md`; plan FC-5). No external reference was opened. Nothing restricted is in this repository (AGENTS.md rule 5). If the notes hold problems like those of 3.4, the disposition changes row by row and the numbers are re-run through the reference scripts.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | `c04-swinging-roller-cam`, version 0.1.0-draft, owner C04, **exact** (closed form at every cam angle; the only bounded iterations are the peak, smallest-radius and interval searches of 2.9). Kind `swept` (master S2): one run per case, queried at the cam angle θ. Convention ID `C-xy-ccw-v1` (plan CC1, CC2, CC4; CD-3) |
| Geometry | Cam centre O at the origin; pivot P at (−c, 0); arm of length L from P to the roller's centre C, above the line of centres; roller of radius Rr (2.2) |
| Assumptions | Rigid, ideal parts; the roller stays in contact (CC8); the cam turns counter-clockwise in every preset and clockwise only as a what-if (CC2); the swing is a C02 program scaled to an angle (2.4); the arm is a line from P to C; no force, mass, spring, friction or wear |
| Inputs | 2.6 |
| Equations | Derivation 2.3 to 2.5; outputs 2.7 |
| Method | Closed form at each cam angle; largest pressure angle, smallest convex pitch radius and turn-back intervals by bounded root finding or refinement on the closed form (2.9) |
| Boundary | 2.8 |
| Sampling | 2.9 |
| Verification | Two reference runs: the chapter run (ch04: closed form against differences and a drop test, ch04 L196, L236) and this topic's run (c04: closed form A against position-only geometry B1 and a drop test B2 on the finished cam). Model tolerance in 2.9. Fixtures in 5.1 |

### 2.2 Frame, signs and units

- **Ground frame.** O at the origin; x to the right, y up; angles counter-clockwise positive (master S1; CC1). SI inside the model (m, rad); mm and degrees on screen.
- **Layout (CC4).** Pivot P = (−c, 0), to the left of the cam. Arm direction ψ measured counter-clockwise from +x, with a = (cos ψ, sin ψ) the unit vector from P along the arm. The roller's centre is C = P + L a, above the line of centres (0 < ψ < 180°).
- **Starting direction.** The roller's centre is on the prime circle at zero swing: cos ψ0 = (c² + L² − Rp²)/(2cL), Rp = Rb + Rr (C01 SSOT 2.9 item 3). This needs |c − L| < Rp < c + L.
- **Swing.** λ(θ) is the swing from the lowest position, counter-clockwise positive, so ψ = ψ0 + λ. λ′ = dλ/dθ and λ″ = d²λ/dθ² are in radians per radian of cam turn. The amplitude Λ is the full swing.
- **Cam angle and direction.** θ is the angle the cam has turned from the start of the rise (CC2). δ = +1 for a cam turning counter-clockwise (every preset), δ = −1 for the clockwise what-if. 0 and 2π are the same position.
- **Cam frame.** A ground point X at cam angle θ is, in the cam frame, X turned through −δθ (clockwise for a counter-clockwise cam; C01 SSOT 2.2). So the stations are stepped off against the rotation, and the pivot, carried round, sits on a circle of radius c about O.
- **Distance and arc.** The roller's centre is r = √(c² + L² − 2cL cos ψ) from O and has travelled Lλ along its arc.
- **Pressure angle φ.** The angle from the way the roller's centre can move (k × a, at right angles to the arm, in the direction of increasing swing) to the push of the cam on the roller (the common normal n), counter-clockwise positive: tan φ = (n·a)/(n·(k × a)) (plan 6.4 heading 5). φ > 0: the push leans away from the pivot (along +a); φ < 0: toward the pivot. The learner is shown the size |φ| and the side in words (finding C04-R8).
- **Travel rate σ and pitch radius ρp.** As in C03 SSOT 2.2: σ is the rate at which the touching point moves along the cam per radian of cam turn, signed with the pitch curve's direction of travel; ρp is the pitch curve's radius of curvature, positive where it is convex (bends round the cam centre). σ < 0 means the drawn cam turns back on itself.

### 2.3 Pitch curve, normal and pressure angle by inversion

Holding the cam still and carrying the pivot round it the other way is a change of viewpoint, not a new motion `[Memory]`: every point is turned through −δθ. The roller's centre in the ground frame is

  C(θ) = P + L a(ψ0 + λ(θ)). (1)

The pitch curve is its path in the cam frame: Pc(θ) = R(−δθ) C(θ). At each station the pivot sits at R(−δθ)P on the pivot circle, and Pc is the point at distance L from it, on the arm turned by ψ0 + λ from the line joining that pivot station to O. This is the construction of 3.7.

**Tangent.** With J the quarter turn counter-clockwise (J = k ×), dR(−δθ)/dθ = −δR(−δθ)J and dC/dθ = Lλ′ Ja, so

  dPc/dθ = R(−δθ) V, V = Lλ′ Ja − δ JC (ground axes). (2)

For δ = +1 this is the plan's λ′L(k × a) − k × C (plan 6.4 heading 5); for the clockwise what-if the sign of the second term changes (finding C04-R10). **No zero tangent:** the component of V along a is −δ c sin ψ, so |V| ≥ c sin ψ > 0 whenever 0 < ψ < 180°, which 2.6 enforces. The starter's "zero tangent" boundary cannot occur inside the model's domain (c04 L150; finding C04-R2).

**Normal.** The unit normal pointing away from the cam is n = δ JV/|V|, which works out to n ∝ C − δLλ′ a. Choosing the other side (the roller outside the pitch curve) is the starter's "wrong normal"; this choice follows from the direction of travel and needs no test of sign (finding C04-R2).

**Pressure angle.** With n ∝ C − δLλ′a, n·a ∝ L − c cos ψ − δLλ′ and n·(k × a) ∝ c sin ψ:

  φ = atan2(L − c cos ψ − δLλ′, c sin ψ). (3)

The two forms agree to 4.4e-16 rad, and (3) agrees with the numeric normal of the pitch curve to 6.5e-12 rad (c04 L196, L195). Consequences `[Derived]`:

- **|φ| < 90°** always, since c sin ψ > 0.
- **On a dwell** λ′ = 0 and φ = atan2(L − c cos ψ, c sin ψ), the same in both directions of turning (c04 L154, L155). It is zero only where c² = L² + r², the right triangle: on the preset's low dwell (40, 75, 85 mm), not on its top dwell, where it is 12.5° (c04 L16, L151). On the C04-P003 layout it is −13.5° on the low dwell and 8.0° on the high one (c04 L69).
- **Direction of turning** changes the sign of the term Lλ′ only: on the rise (λ′ > 0) a counter-clockwise cam subtracts it and a clockwise one adds it. At 60° on the preset: L − c cos ψ = 5.86 mm, Lλ′ = 14.73 mm, c sin ψ = 49.45 mm, so φ = −10.2° counter-clockwise and +22.6° clockwise (c04 L79). Largest values: counter-clockwise 12.6° (rise) and 27.4° (return); clockwise 22.9° and 17.7° (c04 L27, L28, L36, L37; ch04 L212, L213, L230, L231). Which direction is better depends on the layout and on which stroke must be kept low (misconception d).
- **Largest value on a stroke.** At an interior extreme dφ/dθ = 0; otherwise at a stroke end or an inner join of uniform acceleration and retardation. With a large swing the largest value on the rise can be the dwell value at its end: 16.1° at 120° for a 20° swing on the preset layout (c04 L98; finding C04-R9).

### 2.4 The swing program from C02 (candidate edge E1; settles C02-R9)

C02's program takes a lift in metres; C04 needs a swing in radians (finding C02-R9 of the C02 SSOT). Every C02 law is linear in its lift, and C02 revision 0.3 exports the program divided by its lift, the outputs `shape`, `shapeSlope`, `shapeSlope2` and `shapeSlope3` (C02 SSOT 2.7; finding C02-Q3, the alternative E2 of this file's revision 0.2).

**Edge E1** `[New]`. C04 calls `c02-motion-program` with the swing's stroke angles, dwells, laws and declared cam speed, and reads the shapes. It then sets

  λ = Λ·shape, λ′ = Λ·shapeSlope, λ″ = Λ·shapeSlope2, and at the declared speed ω, ωλ′ = ωΛ·shapeSlope, ω²λ″ = ω²Λ·shapeSlope2. (4)

C02 keeps sole ownership of the laws, the joins and the angle checks; C04 re-derives nothing (master P2). C02's parameters still require a lift, on which the shapes do not depend (C02 fixture C02-F39), so C04 passes a fixed 0.050 m (inside C02's domain of 0.001 to 0.100 m), records it in the export and never shows it. The swing is shown in degrees. C02's own invalid states (for example `angles-sum`) are reported with C02's sentence (c04 L179).

The roller's centre then moves along its arc at the speed Lωλ′ with a tangential acceleration Lω²λ″. On the preset at 200 rev/min: rise 4.11 rad/s and 129 rad/s², roller centre 0.308 m/s and 9.69 m/s²; return 5.48 rad/s and 230 rad/s², 0.411 m/s and 17.2 m/s² (c04 L44, L46; ch04 L233, L234). The arm's acceleration toward the pivot (Lω²λ′²) is not shown (CC8; it is a force-related quantity).

### 2.5 The roller cam, its curvature and when it turns back

**Cam.** The roller circle about C touches the cam on the normal, toward the cam:

  Q_g = C − Rr n (ground frame), cam point Q = R(−δθ) Q_g. (5)

It is **not** the point Rr straight in along the radius OC: at 30° on the preset the cam is 33.25 mm from O, not 42.87 − 10 = 32.87 mm (c04 L34; misconception f). The cam is exactly Rr from the pitch curve at every degree (5.2e-18 m, c04 L148).

**Pitch radius.** The tangent's direction in ground axes is α, the angle of V, with V′ = Lλ″ Ja + Lλ′(δ − λ′) a and α′ = (V × V′)/|V|². In the cam frame the tangent turns at the rate α′ − δ, so

  ρp = |V| / (1 − δα′) (convex where 1 − δα′ > 0). (6)

On a dwell ρp = r. On the preset the smallest convex radius is 36.16 mm at the start of the return, where the swing's deceleration is largest; the cam's radius there is 36.16 − 10 = 26.16 mm (c04 L18, L31; ch04 L214). The plan assigns "curvature of a pitch curve" to C05; C04 computes ρp of its own curve because only C04 holds the swinging geometry (finding C04-R3).

**Travel rate.** Differentiating (5) as in (2):

  σ = |V| − Rr(1 − δα′) = (1 − δα′)(ρp − Rr). (7)

σ > 0 everywhere: the roller follows. σ = 0 at an isolated angle: the cam comes to a sharp point there (boundary). σ < 0 on an interval: where the pitch curve is convex with ρp < Rr, the cam the roller needs turns back on itself (a small loop), and a roller swung onto that drawn curve is held off the intended swing (c04 L106). A concave stretch of the pitch curve (1 − δα′ < 0) never turns back for a roller inside it.

**Example of the named state** (c04 L102 to L114). The preset follower with a quicker return, 30° instead of 90°: smallest convex pitch radius 8.74 mm at 180° against a 10 mm roller; least σ −8.55 mm/rad; the cam turns back from 180° to 181.71°; a roller swung onto the drawn curve is held off by up to 0.022 mm of arc. With a 40° return the smallest radius is 13.95 mm and the 10 mm roller follows. Keeping the prime circle at 40 mm (so the pitch curve is unchanged) and changing the roller: 8 mm follows; 8.742953386842652 mm comes to a sharp point; 0.001 mm either side follows or turns back.

**At a join.** λ and λ′ are continuous (no uniform velocity with a roller, 2.6); λ″ jumps at C02's acceleration-step joins, so ρp and σ jump by finite amounts and φ has a corner. On the preset ρp goes from 40.00 to 89.33 mm at 0°, from 43.64 to 59.47 mm at 120°, from 59.47 to 36.16 mm at 180° and from 2191.5 to 40.00 mm at 270° (c04 L156 to L159; finding C04-R14).

### 2.6 Inputs, controls and valid domain

Snapshot parameters `parametersSI` of `c04-swinging-roller-cam` (master S2). Display units in brackets. The model's domain is wider than the learner's fields so that C05 can use the model; the learner fields are a subset.

| Key | Meaning (learner words) | Unit (display) | Model domain | Learner field (More, "Change the follower") | Default (preset) |
|---|---|---|---|---|---|
| `program` | "The swing the arm must make" | the swing amplitude Λ in rad (°), and C02's stroke angles, dwells, laws and cam speed (C02 SSOT 2.6), validated by C02 through E1 | Λ 0.5° to 60°, as rad; C02's domain for the rest | swing whole degrees 5 to 30; C02's angle and law fields | Λ 15°; rise 120° SHM, dwell 60°, return 90° SHM, dwell 90°; 200 rev/min |
| `pivotDistance` c | "How far the pivot is from the cam centre" | m (mm) | 0.010 to 0.500 m | whole mm, 60 to 150 | 0.085 m |
| `armLength` L | "Length of the arm, pivot to roller centre" | m (mm) | 0.005 to 0.500 m | whole mm, 40 to 120 | 0.075 m |
| `baseRadius` Rb | "Radius of the base circle" | m (mm) | 0.005 to 0.200 m | whole mm, 15 to 50 | 0.030 m |
| `rollerRadius` Rr | "Radius of the roller" | m (mm) | 0.001 to 0.100 m | whole mm, 5 to 20 | 0.010 m |
| `direction` δ | "Which way the cam turns" | none | `counter-clockwise`, `clockwise` | the action "Reverse the cam" (activity 3, C04-P005, C04-P006) | `counter-clockwise` |
| θ (query coordinate) | Cam angle | rad (°) | 0 ≤ θ ≤ 2π | 1° by drag, 5° by arrow keys, 30° by Page Up and Page Down; steps stop on joins | 0 |

Cross-field rules, in this order: the arm must reach the prime circle, |c − L| < Rp < c + L (`arm-cannot-reach`); the arm must not pass the line of centres, ψ0 + Λ < 180° (`arm-past-line-of-centres`); the pivot must stay outside the cam, c > r_max − Rr with r_max the roller centre's distance at full swing (`pivot-inside-cam`, a proxy; finding C04-R12); a program that uses `uniform-velocity` on either stroke is **unsupported** (`velocity-step-with-roller`, finding C04-R11). `solverConfig` is empty. `schemaVersion` 1. Unknown keys, missing keys and non-finite numbers are rejected (master S2). Every model-domain rule is restated in `validate()` of the reference script and judged on 20 cases and two domain corners (c04 L161 to L186). The learner-field ranges are checked by the form before the model is called and give the sentences of 2.8 with the same codes.

**Where the learner meets these inputs.** On entry, none: the preset is fixed. Activity 3 offers "Reverse the cam". "Change the follower" in More is the only place an invalid state can be typed. Solved problems open their exact case in the lab (master L1).

### 2.7 Outputs

Run outputs (once per case), SI:

| Output | Definition | Unit | Display (CC6) |
|---|---|---|---|
| `primeRadius`, `startDirection` | Rp; ψ0 (2.2) | m; rad | mm two decimals; degrees, two decimals in More |
| `fullSwing` | r at full swing, its gain r − Rp, the arc travel LΛ | m | mm, two decimals |
| `stations` | At each station (every 30° from 0°, plus any join not on a station): θ, λ, ψ, C, r, the pitch point, φ, ρp, the cam point and its distance from O; one-sided rows at a join | SI | mm two decimals; angles one decimal |
| `pressurePeaks` | Per stroke, the largest |φ|, its cam angle and side; the dwell values | rad | degrees, one decimal |
| `leastPitchCurveRadius` | Smallest convex ρp, its cam angle, and the cam's radius ρp − Rr there | m | mm, two decimals |
| `rates` | Per stroke, the largest ωλ′ and ω²λ″ (by (4)) and the roller centre's Lωλ′ and Lω²λ″ | rad/s, rad/s², m/s, m/s² | three significant figures |
| `profileVerdict` | `follows`, `sharp-point` or `turns-back`; `turnBackIntervals`; least σ and its angle | none; rad; m/rad | words; degrees one decimal |
| `status` | `valid`; the verdict is data, not a failure (CM4) | none | none |

Query outputs at a cam angle θ (master S2; each a `Numeric` with its own status): `swing`, `swingSlope`, `swingSlope2`; `armDirection`; `rollerCentre` (ground), `radius`, `arcTravel`; `pivotStation` (cam frame); `pitchPoint`; `pressureAngle`; `pitchCurveRadius` (where the pitch curve is convex, 1 − δα′ > 0; status `not-convex` elsewhere, and never a large number where the curve is straight; finding C04-R15; the name is C03's, C03 SSOT 2.7); `profilePoint`, `profileRadius`; `travelRate`; `insideTurnBack`; `angularVelocity`, `angularAcceleration` (at the declared speed); `atJoin` within 1e-12 rad of a join, with one-sided values of φ, ρp and σ. There are no branches (one cam point per θ).

### 2.8 Invalid, boundary and event states

Exact learner sentences (draft `[New]`). Values in braces are the model's values formatted as in 2.7.

| State | Status (master S2) | Trigger | Learner sentence | Result shown | Recovery |
|---|---|---|---|---|---|
| Ordinary | `valid` | Every case where the roller can follow | (activity sentences, 3.3) | Current | — |
| Cam comes to a point | `valid`, verdict `sharp-point` | Least σ zero to tolerance, nowhere negative | "The cam comes to a sharp point at {θ}°. The roller can still follow it, but only just." | Current; the point marked | — |
| Cam turns back on itself | `valid`, verdict `turns-back` | σ < 0 on an interval | "A roller of {Rr} mm cannot follow this cam. Between {a}° and {b}° the pitch curve bends round more tightly than the roller ({ρp} mm against {Rr} mm), so the cam it needs turns back on itself." | Current; the looped part dotted, labelled "cannot be followed"; the roller not drawn there | Smaller roller, gentler or longer stroke; Reset |
| Arm cannot reach | `invalid-input`, `arm-cannot-reach` | Rp ≤ |c − L| or Rp ≥ c + L | "With these lengths the arm cannot put the roller on the prime circle. The prime radius must be between {|c − L|} and {c + L} mm." | Previous run, labelled "previous" (master U4) | Edit; Reset |
| Arm past the line of centres | `invalid-input`, `arm-past-line-of-centres` | ψ0 + Λ ≥ 180° | "This swing would carry the arm past the line through the pivot and the cam centre. Use a swing of less than {180° − ψ0}°." | Previous run | Edit; Reset |
| Pivot inside the cam | `invalid-input`, `pivot-inside-cam` | c ≤ r_max − Rr | "At full swing the cam would reach past the pivot ({r_max − Rr} mm against {c} mm). Move the pivot further out or use a smaller swing." | Previous run | Edit; Reset |
| Law not available with a roller | `unsupported`, `velocity-step-with-roller` | A uniform-velocity stroke | "Uniform velocity makes the arm's speed change suddenly at the ends of the stroke, so the pitch curve has corners that a roller cannot follow. Choose another law." | Previous run | Change the law |
| Field out of range | `invalid-input`, `pivot-range`, `arm-range`, `base-range`, `roller-range`, `swing-range` | Outside the learner field | "{Quantity} must be a whole number of {unit} from {low} to {high}." | Previous run | Edit; Reset |
| Program invalid | C02's code (C02 SSOT 2.8), through the C02 edge | Any C02 rule | C02's sentence | Previous run | As in C02 |
| Not a number, unknown direction, unknown or missing key | `invalid-input`, `not-a-number`, `unknown-direction`, `unknown-key`, `missing-key` | Fields, case links, imports | "Enter a number." (fields); "This case cannot be opened. The preset is shown instead." (links, master U1) | Previous run / preset | Edit / automatic |
| Query outside the turn | query `unsupported`, `angle-out-of-range` | θ < 0, θ > 2π or not finite | Not reachable by a learner (the cursor wraps); as C02 | — | — |

A turned-back cam is a valid calculation with a verdict (CM4): the numbers are exact for the curve the formulas give, and the screen says plainly that the roller cannot follow it and why (CC8).

### 2.9 Method, sampling, query and tolerance

- **Method.** Closed form at each cam angle: C02's values through (4), then (1) to (7). Largest |φ| per stroke: candidates at the stroke ends and inner joins (one-sided) and at the roots of dφ/dθ found by a fixed 400-point scan and 90 bisections. Smallest convex ρp and least σ: the one-sided ends of each smooth piece and the roots of their derivatives (σ uses C02's third derivative), found by a 2000-point scan and 90 bisections. Turn-back intervals: σ at 2000 points per piece, sign changes refined by 80 bisections. All bounded; computed once per run; nothing depends on frame rate (finding C04-R16).
- **Query.** Exact at the given θ; never interpolated; within 1e-12 rad of a join the query returns `atJoin` and the after-values (C02 SSOT 2.9).
- **Sampling for drawing, tables and export.** Pitch curve and cam at every whole degree, plus each join as two points, plus the stations; straight lines between those points within each smooth piece, never across a turn-back interval's ends. Display only: cursor, metrics, sentences, grading and export never interpolate.
- **Model tolerance** (master S4 form, for T2 tests against the fixtures): rtol = 1e-9 and atol = 1e-9 × L₀ for lengths (L₀ = Rp + LΛ), 1e-9 rad for angles, 1e-9 relative for rates. A cam angle of a largest pressure angle or of a smallest radius is a flat extreme and is held to 2e-5 rad (the agreement found is 9.2e-6 rad, c04 L189). A quantity whose expected value is zero (for example the angular acceleration at mid-rise, 7.9e-15 rad/s², c04 L48) is tested with the absolute tolerance only. Values printed in 5.1 are rounded for reading; T2 tests take the full-precision values of c04 output.
- **Two-method agreement recorded** `[Run]`, 22 December 2026, `py -3.11 -B` (c04 L188 to L200): pitch point (closed form against two crossing circles and a point turned about the pivot) 1.1e-15; pressure angle against the numeric normal 6.5e-12 rad; largest pressure angle (roots against golden-section search) 8.6e-12 rad, its cam angle 9.2e-6 rad; pitch radius (closed form against circles through three neighbouring points) 3.8e-8; smallest convex pitch radius 1.6e-6 (the B1 search is a 400-point grid without refinement); roller cam (normal offset against the crossing of neighbouring roller circles) 1.4e-13; travel rate 8.8e-10; full-swing distance 4.7e-16; largest angular velocity 1.5e-7; swing recovered by swinging the roller down onto the polygon of the finished cam (14 400 points, test angles off the vertices) 1.9e-8 (the polygon's sag). The chapter run's own figure for the swing: ch04 L381.

### 2.10 What C04 owns, and what later topics may take from it

C04 owns, and is the only place that defines:

1. **The swinging-roller layout**: ψ0 by the cosine rule, C, r, the arc travel, and the reach rules of 2.6.
2. **Its pitch curve and roller cam by inversion**, for both directions of turning (2.3, (5)).
3. **Its pressure angle** (3), the sign convention, the largest value per stroke and the dwell values.
4. **Its pitch-curve radius of curvature** (6), the cam's radius ρp − Rr, the travel rate (7) and the verdicts `follows`, `sharp-point`, `turns-back` with their intervals.
5. **The scaling of a C02 program into a swing** (edge E1, (4)), and the arm's rates.
6. **The construction contract** of 3.7 for a swinging follower.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, θ)`. Snapshot: topicId `C04`, modelId `c04-swinging-roller-cam`, modelVersion `0.1.0`, schemaVersion 1, conventionId `C-xy-ccw-v1`, solverConfig `{ method: "closed form and bisection", modelC02: "0.1.0" }`.

Candidate consumers (edges are the plan's CM1 proposals; each needs approval at the start of the consumer's cycle, master Q3):

| Consumer | May consume | Note |
|---|---|---|
| C05 | items 1 to 4 | C05 owns undercutting as a design test across C03 and C04, the smallest base circle, largest roller or stroke angle that meets a limit, searches and the limit line (CD-10). It does not re-derive C04's pitch curve, pressure angle or pitch radius |
| C02 | nothing | The C02 edge runs from C04 to C02 only; no edge back (no cycle, CM1) |
| C03 | nothing | The inversion is the same idea; the code is not shared (finding C04-R17) |

C04 does **not** own: the motion laws, the program or the rates of a translating follower (C02); the circles' definitions (C01); translating followers (C03); design tests, limits and searches (C05).

## 3. Teaching content and experiment design

Lesson blocks of `draft/content.md` carry the stable IDs of this file, plus C04-OV (Overview), C04-SC (scope and symbols), C04-EX (Experiment stage) and C04-RC (Recap); the construction steps C04-K1 to C04-K6 have their own blocks.

Six sections (master L1, U1): Overview, Concepts, Experiment, Solved problems, Assessment, Recap. Chapter rules X1 to X10 and V1 to V8 of the Chapter 1 SSOT are applied as proposed by plan CN1 (CD-2). No Plant visit (CD-8, CV2).

### 3.1 Overview (route `intro`)

- Application and question (1.3), with one original figure: the preset (pivot on the left, arm, roller, cam) beside its swing diagram, the dot on both (CF3), caption "The arm swings up 15°, waits, swings back and waits. This is the cam that does it."
- Prerequisite refresher: "In Cam/follower basics you met the base circle, the prime circle and the pitch curve. In Follower motion laws you chose how a follower moves. Here the follower swings on a pivot instead of sliding."
- Objectives: the four of 1.2 in learner words.
- Effort: not stated (1.1).
- One primary action, "Start the experiment"; secondary link to Concepts (master U8).

### 3.2 Concepts (route `concepts`)

Seven short blocks in dependency order (master L1). Each opens with one sentence and a figure; detail opens on request. Figures are stills of the Experiment's stage, original and code-drawn.

| ID | Title | What it says (draft `[New]` wording; teaching content `[Memory]`) | Figure | Prediction or check | Misconception |
|---|---|---|---|---|---|
| C04-C1 | A follower on a pivot | "The arm turns about a fixed pivot. Its roller rests on the cam, and the cam's shape makes the arm swing up and back." Pivot distance c, arm L, prime radius Rp; the starting direction from the cosine rule, cos ψ0 = (c² + L² − Rp²)/(2cL) (2.2). On the preset 40, 75 and 85 mm make a right triangle, so the arm starts square to the line from the cam centre to the roller's centre (c04 L30) | The layout with the triangle O, P, C marked | "Is the arm horizontal at the start?" (no, 28.1° up) | (a) |
| C04-C2 | The swing, the arc and the distance | "The swing follows the same laws as a sliding follower, but in degrees. The roller's centre moves along an arc about the pivot, so its distance from the cam centre grows a little less than the distance it travels." Preset: 19.47 mm gain for 19.63 mm of arc (c04 L29). Arc = L × swing in radians. More: how the swing is taken from Follower motion laws (2.4) | Arc and radius side by side | "After the full 15° swing, how far has the roller's centre travelled?" (19.6 mm) | (b) |
| C04-C3 | Hold the cam, carry the pivot | "To find the cam, stop it and take the pivot round it the other way, on a circle through the pivot. At each station strike the arm's arc from the pivot and turn the arm up by that station's swing; its end is a point of the pitch curve." (2.3, 3.7) | Three pivot stations with their arcs | "Which way round do the pivot stations go?" (against the cam's turning) | (a), (b) |
| C04-C4 | From pitch curve to cam | "Draw a roller circle at every point of the pitch curve; the cam is the curve that touches them all from inside, along the line at right angles to the pitch curve. Where the pitch curve bends round more tightly than the roller, the cam would have to turn back on itself, and the roller cannot follow it." Preset: smallest convex pitch radius 36.16 mm, so the cam's is 26.16 mm (c04 L31). More: equations (5) to (7) | The cam inside the roller circles; a looped stretch marked "cannot be followed" | "Is the cam 10 mm inside the pitch curve along the radius?" (no: along the normal) | (f), (g) |
| C04-C5 | The pressure angle of a swinging roller | "The roller's centre can only move at right angles to the arm. The pressure angle is the angle between that direction and the push of the cam. On the rise of the chapter cam it reaches 12.6°, on the quicker return 27.4°. Turn the cam the other way and they become 22.9° and 17.7°." tan φ = (L − c cos ψ − Lλ′)/(c sin ψ) for a counter-clockwise cam; + Lλ′ for clockwise. "On a dwell the arm does not move, yet the push still leans unless the arm is square to the line from the cam centre to the roller's centre: 12.5° on the top dwell here." (2.3; c04 L16, L27, L28, L36, L37) | The push, the arm and the angle at 41° | "Does the direction of turning change the angle on a dwell?" (no) | (c), (d), (e) |
| C04-C6 | Setting out a swing to a limit | "A larger swing or a quicker stroke makes the arm swing faster, which leans the push further. To keep the pressure angle under a limit, try a longer stroke angle or a smaller swing and check the largest value." Preset: a return of 90° gives 27.4°, 105° gives 24.8°, 120° gives 22.9° (c04 L88 to L90) | The largest pressure angle against return angle, three bars | "Which return angle is the shortest that keeps it at or below 25°?" (105°) | — |
| C04-C7 | What this lab leaves out | "Everything here is the shape and motion of perfect parts that always touch. Nothing here shows forces, springs, wear, whether the arm itself clears the cam, or how the cam is cut." (CC8) | none | none | — |

Concept checks are unmarked and store nothing (Chapter 1 rule X7).

### 3.3 Experiment (route `experiment`)

One screen (V1), stage first: the cam, pivot, arm and roller on the left, the swing diagram (λ against θ, from C02's query through E1) on the right, tied by one dot (CF3); the four curves in four line styles with names (CF2), plus the pivot circle in a fifth style; equal scales and a scale bar (CF1). Showing the swing diagram on entry is the justified exception to X1 (CP1, CD-9). Entry state: activity 1, paused, θ = 0, the preset (X8). Controls: Play/Pause, Reset this, the activity's one action, More, Next (V2). Policy `2d-only` (4).

| # | ID | Activity | Instruction (one sentence) | Handle and action | Observation after the action (template; value at the target state) | More |
|---|---|---|---|---|---|---|
| 1 | C04-A001 | Watch the arm | "Turn the cam and watch the arm swing." | The cam; Play | "The arm starts {ψ0}° above the line of centres and swings {Λ}° more, taking the roller's centre {LΛ} mm along its arc and {r − Rp} mm further from the cam centre." Preset 28.1, 15, 19.6, 19.5 (c04 L10, L29) | The cosine rule; the station table (c04 L12 to L23); at 200 rev/min the arm's largest angular velocity 4.11 rad/s on the rise and 5.48 rad/s on the return (c04 L44, L46) |
| 2 | C04-A002 | Carry the pivot round | "Press Hold the cam, then step the pivot round its circle." | Station step buttons (30°); action Hold the cam (CF4); optional construction tools of 3.7 (unmarked) | After twelve steps: "Each dot is where the arm's end is at that station; the twelve dots are the pitch curve. The cam touches every roller circle from inside, so it is {Rr} mm inside the pitch curve, measured along the normal." Then Show the cam | Roller choice keeping the prime circle at 40 mm, on a version of the preset with a 30° return: 8 mm follows, 8.74 mm comes to a sharp point, 10 mm "cannot be followed" with the turn-back sentence of 2.8 (c04 L102 to L114) |
| 3 | C04-A003 | Which way should it turn? | "Press Reverse the cam and compare the largest angles." | Action Reverse the cam | "Counter-clockwise the largest pressure angle is {φr}° on the rise and {φd}° on the return; clockwise it is {φr′}° and {φd′}°." Preset 12.6, 27.4; 22.9, 17.7 (c04 L27, L28, L36, L37). On a dwell: "The direction makes no difference here: {φ}° either way." (12.5°, c04 L154) | Pressure-angle plot against cam angle in both directions; the return angle choice of C04-C6 (90°, 105°, 120°, c04 L88 to L90) |

Task contract (template 3):

| ID | Objective | Starting state | Exact action that counts | Done (no score, X6, X7) | Feedback | Transfer |
|---|---|---|---|---|---|---|
| C04-A001 | LO1 | Preset, θ = 0, paused | The cam turned through at least one full turn (drag or Play) | Marked explored after one turn | The observation sentence | C04-P101, C04-P102 |
| C04-A002 | LO2 | Preset, θ = 0, paused, turning view | Hold the cam on and the pivot stepped through all twelve stations | Marked explored after the twelfth station | The observation sentence; each dot stays on the cam | C04-P103, C04-P104 |
| C04-A003 | LO3, LO4 | Preset, counter-clockwise, pressure angle shown | Reverse the cam pressed and the cam turned through the rise and the return in each direction | Marked explored after both directions | The observation sentence | C04-P105, C04-P106, C04-P108 |

The optional unmarked guess of X5 may precede activity 3 ("Which direction will give the smaller angle on the return?").

### 3.4 Solved problems (route `solve`)

Each problem opens its exact case in the lab (master L1). All numbers are new (disposition **replaced**, 1.5). In every case the stations are 30° apart and the cam turns counter-clockwise unless stated. Worked problems reveal steps one at a time; practice problems start empty, check each answer, give hints on request and reveal the solution only on request (master U8). Answer checks use the rule of 3.6.

**Plan case names and the IDs used here:**

| Plan name | ID here | Plan name | ID here |
|---|---|---|---|
| C04-W1 | C04-P001 | C04-P1 | C04-P003 |
| C04-W2 | C04-P002 | C04-P2 | C04-P004 |
| (none) | C04-P005 to C04-P008 (new; finding C04-R6) | Activities 1, 2, 3 | C04-A001, C04-A002, C04-A003 |

| ID | Type | Method | Given | Answer | Fixture |
|---|---|---|---|---|---|
| C04-P001 | Worked | Starting direction; roller centre and its distance; pitch point by inversion; pressure angle; roller cam; smallest pitch radius | Pivot 85 mm left of O, arm 75, base 30, roller 10 (prime 40), swing 15°; rise 120° SHM, dwell 60°, return 90° SHM, dwell 90° | ψ0 28.07°; distances 40.00, 42.87, 49.79, 56.65, 59.47, 59.47, 59.47, 54.65, 44.91, 40.00, 40.00, 40.00 mm; pressure angle −11.6° at 30°, −10.2° at 60°, 12.5° on the top dwell, 26.0° at 210°; largest 12.6° at 41.0° (rise), 27.4° at 222.2° (return); full swing 59.47 mm, gain 19.47 mm, arc 19.63 mm; smallest convex pitch radius 36.16 mm, cam 26.16 mm | C04-F1 to C04-F5 |
| C04-P002 | Worked | Rates at a declared speed | The same follower at 200 rev/min | Rise 0.100 s, return 0.075 s; rise 4.11 rad/s and 129 rad/s², roller centre 0.308 m/s and 9.69 m/s²; return 5.48 rad/s and 230 rad/s², 0.411 m/s and 17.2 m/s²; at 60°: 7.50°, 4.11 rad/s, no angular acceleration | C04-F6, C04-F7 |
| C04-P003 | Practice | All of C04-P001 and the rates, on a new layout | Pivot 120, arm 100, base 35, roller 12 (prime 47), swing 20°; rise 150° CYC, dwell 30°, return 120° CYC, dwell 60°; 200 rev/min | ψ0 22.39°; swing 6.13° at 60°, 13.87° at 90°, 10.00° at 240°; full swing 81.69 mm (gain 34.69), arc 34.91 mm; φ −13.5° on the low dwell, 8.0° on the high dwell; largest 27.6° at 54.4° (rise), 26.5° at 238.1° (return); smallest convex pitch radius 47.00 mm on the low dwell; rise 5.59 rad/s and 140 rad/s², return 6.98 rad/s and 219 rad/s² | C04-F10, C04-F11 |
| C04-P004 | Practice | Swing from an arc; starting direction; full-swing distance | Arm 90 mm, pivot 110 mm, prime 45 mm; the roller's centre must travel 24 mm along its arc | Swing 0.2667 rad = 15.28°; ψ0 23.37°; full swing 68.83 mm from O, gain 23.83 mm | C04-F12 |
| C04-P005 | Worked | Pressure angle in both directions of turning | The C04-P001 follower, counter-clockwise and clockwise, at 60° and 210° and on the top dwell | At 60°: −10.2° and +22.6°; at 210°: +26.0° and −8.2°; top dwell 12.5° both; largest 12.6°/27.4° against 22.9°/17.7° | C04-F8, C04-F13 |
| C04-P006 | Practice | Pressure angle in both directions | The C04-P003 follower turned clockwise | Largest 21.7° at 80.4° (rise), 32.0° at 254.8° (return), against 27.6° and 26.5° counter-clockwise; to keep both strokes below 30°, turn it counter-clockwise | C04-F14 |
| C04-P007 | Worked | Setting out a stroke angle to a limit | The C04-P001 follower, swing 15°, rise 120° SHM, dwell 60°; the return (SHM) must keep the pressure angle at or below 25°; try returns of 90°, 105°, 120° | 27.4° (no), 24.8° (yes), 22.9° (yes): the shortest return that meets the limit is 105°, leaving a bottom dwell of 75° | C04-F15 |
| C04-P008 | Practice | Setting out a stroke angle to a limit | The C04-P003 follower, swing 20°, CYC both ways, top dwell 30°, return 120°; both strokes at or below 27°; try rises of 150°, 165°, 180° | Rise 27.6° (no), 26.0° (yes), 24.6° (yes), return 26.5° each time: a rise of 165° and a bottom dwell of 45° | C04-F16 |

**C04-P001 (worked)** (c04 L9 to L34; ch04 L197 to L229). Known: c = 85, L = 75, Rb = 30, Rr = 10 mm; Λ = 15°; the chapter program. Unknown: the layout at the start, the pitch curve and cam at the stations, the pressure angle. Diagram: cam centre, pivot circle (85 mm), prime circle (40 mm), arm.

1. Prime radius Rp = 30 + 10 = 40 mm. cos ψ0 = (85² + 75² − 40²)/(2 × 85 × 75) = 11 250/12 750 = 0.8824, ψ0 = 28.07°. Check: 40² + 75² = 85², so the angle at the roller's centre is 90° (c04 L10, L30).
2. Station 60°: half way through the rise, so the swing is 7.50° (simple harmonic); ψ = 35.57°. Distance from O: r² = 85² + 75² − 2 × 85 × 75 cos 35.57°, r = 49.79 mm (c04 L14).
3. Hold the cam: the pivot is carried 60° clockwise round its 85 mm circle. From there the arm, 75 mm long, points 35.57° up from the line to the cam centre; its end is the pitch point at 60°. Repeat for every station: 40.00, 42.87, 49.79, 56.65, 59.47, 59.47, 59.47, 54.65, 44.91, 40.00, 40.00, 40.00 mm (c04 L12 to L23).
4. How fast it swings at 60°: λ′ = (π/2)(Λ/β) = (π/2)(15/120) = 0.196 rad per rad; Lλ′ = 14.73 mm.
5. Pressure angle at 60°: L − c cos ψ = 75 − 85 cos 35.57° = 5.86 mm; c sin ψ = 49.45 mm; tan φ = (5.86 − 14.73)/49.45, φ = −10.2°: the push leans toward the pivot (c04 L79).
6. On the top dwell λ′ = 0 and ψ = 43.07°: tan φ = (75 − 62.09)/58.05, φ = 12.5°. Not zero: only the low dwell, where the arm is square to O–C, gives zero (misconception e; c04 L16).
7. Largest values (from the lab, or by trying angles): 12.6° at 41.0° on the rise, 27.4° at 222.2° on the quicker return (c04 L27, L28).
8. Full swing: ψ = 43.07°, r = 59.47 mm, a gain of 19.47 mm; the arc is 75 × 15π/180 = 19.63 mm, a little more (c04 L29; misconception b).
9. The cam: at 30° the roller's centre is 42.87 mm from O and the cam touches the roller 33.25 mm from O, along the normal, not 32.87 mm along the radius (c04 L34). Working by the cosine rule (c04 L206 to L208): the arm makes γ = 87.88° with the line from C to O, so the way C can move is 2.12° off the outward radial line, toward the pivot; φ = 11.64° leans a further step toward the pivot, 13.76° in all; the distance is √(r² + Rr² − 2 r Rr cos 13.76°) = 33.247 mm.
10. The pitch curve's smallest convex radius is 36.16 mm, at the start of the return; the cam's is 26.16 mm, above zero, so the roller follows (c04 L31 to L33).

**C04-P002 (worked)** (c04 L42 to L48; ch04 L232 to L235).

1. 200 rev/min = 20.94 rad/s. The rise takes (120π/180)/20.94 = 0.100 s, the return 0.075 s.
2. Simple harmonic: the largest swing slope is (π/2)(Λ/β) = 0.196 rad per rad on the rise. Angular velocity 20.94 × 0.196 = 4.11 rad/s. Largest swing acceleration (π²/2)(Λ/β²) × ω² = 129 rad/s².
3. The roller's centre: 0.075 × 4.11 = 0.308 m/s and 0.075 × 129 = 9.69 m/s² along its arc.
4. Return (90°): 5.48 rad/s, 230 rad/s², 0.411 m/s, 17.2 m/s².
5. At 60°: half way, the swing is 7.50°, the angular velocity is at its largest, 4.11 rad/s, and the angular acceleration is zero.

**C04-P003 (practice).** Pivot 120 mm to the left of O, arm 100 mm, base 35 mm, roller 12 mm; swing 20°; rise 150° cycloidal, dwell 30°, return 120° cycloidal, dwell 60°; 200 rev/min. Find the starting direction, the swing at 60°, 90° and 240°, the full-swing distance and arc, the pressure angle on each dwell, the largest pressure angles, and the largest angular velocity and acceleration on each stroke.
Hints: "Prime radius = base + roller." "Cycloidal: largest slope 2Λ/β, largest acceleration 2πΛ/β² (Follower motion laws)." "On a dwell use tan φ = (L − c cos ψ)/(c sin ψ)."
Solution (c04 L51 to L74; ch04 L237 to L255): Rp 47 mm; ψ0 = 22.39°. Swing 6.13°, 13.87°, 10.00°. Full swing ψ = 42.39°, 81.69 mm (gain 34.69 mm); arc 100 × 20π/180 = 34.91 mm. Low dwell: tan φ = (100 − 120 cos 22.39°)/(120 sin 22.39°), φ = −13.5° (toward the pivot); high dwell 8.0°. Largest 27.6° at 54.4° (rise), 26.5° at 238.1° (return). Smallest convex pitch radius 47.00 mm, on the low dwell; the cam's 35.00 mm. Rates: rise 2 × 0.349/2.618 × 20.94 = 5.59 rad/s and 140 rad/s²; return 6.98 rad/s and 219 rad/s².
Feedback: "0° on the low dwell": "The arm is not square to the line from the cam centre to the roller's centre here: 120² is not 100² + 47²." The arc (34.91 mm) is within the answer margin of the gain (34.69 mm), so it has no reply of its own; the general reply for the gain says it is not the arc.

**C04-P004 (practice).** An arm of 90 mm swings about a pivot 110 mm from the cam centre; the prime circle is 45 mm. The roller's centre must travel 24 mm along its arc. Find the swing, the starting direction and the distance of the roller's centre from the cam centre at full swing.
Hints: "Arc = arm × swing in radians." "Then add the swing to the starting direction and use the cosine rule."
Solution (c04 L75 to L77; ch04 L256, L257): swing 24/90 = 0.2667 rad = 15.28°; ψ0 = 23.37°; at full swing r = 68.83 mm, a gain of 23.83 mm.
Feedback: Arc added to the radius (69.00 mm) is within the answer margin of 68.83 mm, so it has no reply of its own; the general reply says the arc is not added to the radius. "0.27°": "24/90 is in radians; turn it into degrees."

**C04-P005 (worked)** (c04 L78 to L81; ch04 L230, L231).

1. The C04-P001 follower. For a clockwise cam the stations go counter-clockwise and the sign of Lλ′ in the pressure angle changes: tan φ = (L − c cos ψ + Lλ′)/(c sin ψ).
2. At 60° (rise, Lλ′ = 14.73 mm): counter-clockwise (5.86 − 14.73)/49.45 gives −10.2°; clockwise (5.86 + 14.73)/49.45 gives +22.6°.
3. At 210° (return, Lλ′ = −17.00 mm, L − c cos ψ = 9.24, c sin ψ = 53.86): counter-clockwise 26.0°, clockwise −8.2°.
4. On the top dwell Lλ′ = 0: 12.5° either way.
5. Largest: counter-clockwise 12.6° (rise) and 27.4° (return); clockwise 22.9° and 17.7°. With this layout, a counter-clockwise cam is kinder to the rise and a clockwise one to the return.

**C04-P006 (practice).** The C04-P003 follower is driven by a cam turning clockwise instead. Find the largest pressure angle on each stroke and say which direction keeps both strokes below 30°.
Hints: "Clockwise: + Lλ′ in the top line." "Compare with C04-P003's 27.6° and 26.5°."
Solution (c04 L82 to L84): clockwise 21.7° at 80.4° (rise) and 32.0° at 254.8° (return); counter-clockwise keeps both below 30°.
Feedback: "Clockwise": "Clockwise the return reaches 32.0°."

**C04-P007 (worked)** (c04 L86 to L90).

1. The C04-P001 follower; swing 15°; rise 120° SHM, dwell 60°; the return must keep the pressure angle at or below 25°.
2. Return 90° (the chapter cam): 27.4°, too large.
3. A slower return swings the arm more slowly, so Lλ′ is smaller and the push leans less. Return 105°: 24.8°, meets the limit. Return 120°: 22.9°.
4. The shortest that meets the limit is 105°; the bottom dwell becomes 360 − 120 − 60 − 105 = 75°. The rise is unchanged at 12.6°.

**C04-P008 (practice).** The C04-P003 follower, swing 20°, cycloidal both ways, top dwell 30°, return 120°. Both strokes must keep the pressure angle at or below 27°. Try rises of 150°, 165° and 180°, and give the bottom dwell.
Hints: "Only the rise changes; check its largest value each time." "Check the return too: 26.5°."
Solution (c04 L91 to L94): 27.6° (no), 26.0° (yes), 24.6° (yes); the return stays at 26.5°. A rise of 165° and a bottom dwell of 45°.
Feedback: "150°": "Its rise reaches 27.6°." "180°": "That meets it, but 165° is the shortest that does."

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one question at a time; free retry; no answer shown first; hints on request (two rungs); feedback per item for the common slip (master L1, U8). The items are fixed; rotation of parameter sets is left to faculty (FC-5). Every numeric slip named in the feedback column was computed and confirmed to fall outside the answer rule (c04 L116 to L145).

| ID | LO | Type | Learner wording (given and ask) | Accepted answer | Hints | Feedback on the common slips |
|---|---|---|---|---|---|---|
| C04-P101 | LO1 | Calculate, two boxes | "A swinging roller follower: pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm, roller 10 mm. The arm swings 18°. (a) At what angle above the line of centres does the arm start? (b) How far is the roller's centre from the cam centre at full swing?" | 23.83°; 66.92 mm (c04 L117 to L119) | 1: "The roller starts on the prime circle, 42 mm." 2: "Cosine rule for the start; then add 18° and use it again." | 16.05: "Use the prime circle, 42 mm, not the base circle." 50.31: "That is the angle at the cam centre; the arm's angle is at the pivot." 34.40: "Add the swing to the starting direction, not to zero." 60.00: "The swing is an angle, not a length." |
| C04-P102 | LO1 | Calculate, two boxes | "Arm 60 mm, pivot 100 mm from the cam centre, prime circle 45 mm. The roller's centre must travel 14 mm along its arc. (a) How large a swing? (b) How far is the roller's centre from the cam centre at full swing?" | 13.37°; 55.41 mm (c04 L120 to L123) | 1: "Arc = arm × swing in radians." 2: "The start is at 15.29°; add the swing and use the cosine rule." | 0.23: "14/60 is in radians; turn it into degrees." 17.83: "Divide by the arm, not the prime radius." 59.00: "The roller's centre moves on an arc, not straight out." 43.88: "Add the swing to the starting direction." |
| C04-P103 | LO2 | Construction (graded, 3.7): place two points | A part-built pitch curve (accessible text): "Pivot 90 mm to the left of the cam centre, roller above the line of centres, arm 70 mm, base circle 28 mm, roller 10 mm. The arm swings 16° with simple harmonic motion over 120°, waits 30°, comes back with simple harmonic motion over 120° and waits 90°. The cam turns counter-clockwise. Ten station points are drawn. Place the points for the stations at 60° and 240°." | Points 47.49 mm and 40.73 mm from O, in the directions of c04 L125 and L126 | 1: "Carry the pivot round against the turning, then strike the arm's arc from it." 2: "Turn the arm up from where its arc meets the prime circle by the swing at that station: 8° at 60°." | Point mirrored: "The cam turns counter-clockwise, so carry the pivot clockwise." Point on the prime circle: "Add the swing at that station." Point below the prime circle: "Turn the arm away from the cam centre, not toward it." |
| C04-P104 | LO2 | Calculate one box; choose one | "A swinging roller follower: pivot 85 mm to the left of the cam centre, roller above the line of centres, arm 75 mm, roller 10 mm; the cam turns anticlockwise. At a cam angle of 30° the roller's centre is 42.87 mm from the cam centre and the push leans 11.6° toward the pivot from the way the roller's centre can move. (a) How far from the cam centre does the cam touch the roller (answer within 0.1 mm)? (b) Another cam's pitch curve has a smallest convex radius of 8.74 mm. Can a roller of 10 mm follow it? Yes / no / only just." | (a) 33.25 mm, within 0.1 mm (rejects 32.87 along the radius and 33.05 with the push leaning the wrong way); (b) no: the cam would turn back on itself (c04 L127 to L129, L102 to L104, L209, L210) | 1: "The roller touches the cam along the normal to the pitch curve, not along the radius." 2: "A roller can follow only where the pitch curve's convex radius is larger than the roller." | 32.87: "That is 10 mm straight in along the radius." "Only just": "That is when the two are equal; 10 mm is larger than 8.74 mm." |
| C04-P105 | LO3 | Calculate, two boxes | "A swinging roller follower: pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm, roller 10 mm, swing 18°. It moves on rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°; the cam turns counter-clockwise. Find the size of the pressure angle at (a) 60° and (b) 210°." | 22.9°; 20.1° (c04 L130 to L132) | 1: "λ′ is the swing's slope in radians per radian; at 60° it is at its largest, (π/2)(Λ/β)." 2: "tan φ = (L − c cos ψ − Lλ′)/(c sin ψ)." | 67.1 or 69.9: "That is measured from the arm; measure from the line at right angles to it." 4.6 or 0.8: "Use the swing slope per radian, not per degree." 15.3 or 19.3: "That is for a cam turning clockwise: the sign of Lλ′ changes." |
| C04-P106 | LO3 | Choose one, then calculate | "A swinging roller follower: pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm, roller 10 mm, swing 18°; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°. (a) Which way should the cam turn to give the smaller largest pressure angle on the rise? (b) What is the size of the pressure angle on the top dwell?" | (a) clockwise (15.9° against 27.4°); (b) 4.7° (c04 L133 to L136) | 1: "Compare the rise with + Lλ′ and with − Lλ′." 2: "On a dwell λ′ = 0: tan φ = (L − c cos ψ)/(c sin ψ)." | 0: "The arm is still, but the push leans unless the arm is square to the line from the cam centre to the roller's centre." 15.9: "That is the low dwell; at the top ψ = ψ0 + 18°." |
| C04-P107 | LO4 | Choose one, then calculate | "An arm of 80 mm: the roller's centre must travel at least 20 mm along its arc. (a) Which of these swings does it: 14° or 16°? (b) With that swing, on a follower with its pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm and roller 10 mm, what is the size of the pressure angle on the top dwell?" | (a) 16° (14° gives 19.55 mm, 16° gives 22.34 mm); (b) 2.9° (c04 L137 to L140) | 1: "Arc = 80 × swing in radians." 2: "Top dwell: ψ = 23.83° + 16°." | 14°: "80 × 14π/180 = 19.55 mm, just short." 0.9: "That is for 14°; use the swing you chose." 0: "The push leans on a dwell too." |
| C04-P108 | LO4 | Choose one, then calculate | "A swinging roller follower: pivot 85 mm to the left of the cam centre, roller above the line of centres, arm 75 mm, base circle 30 mm, roller 10 mm, swing 20°; the cam turns anticlockwise. Rise 120° simple harmonic, dwell 60°, return simple harmonic, then a dwell for the rest of the turn. The pressure angle must stay at or below 30° on the return. (a) Return of 90° or 120°? (b) Its largest pressure angle on the return (size)." | (a) 120° (90° gives 33.2°); (b) 28.1° (c04 L141 to L144) | 1: "A slower return lowers Lλ′." 2: "Find the largest value in the lab or by trying angles near 230°." | 33.2: "That is the 90° return." 16.1: "That is the rise." |

Item text is draft `[New]` with no faculty review. Learner screens show the objective in words, not these IDs (master U8).

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer in the unit printed beside the field. Proposed `[New]`, pending FC-7: rtol = 0.01, with atol 0.02 mm for lengths and 0.2° for angles (as C03 SSOT 3.6). Choices are marked on the exact set. The printed answer is always accepted. One percent rejects every listed slip (c04 L145).

**Construction marking** (Assessment only; plan CG3 adapted): a placed point is accepted when its direction from O is within 2° of the expected direction and its distance from O within 3 percent of the **arc travel** LΛ of the expected distance (0.59 mm on C04-P103; c04 L124, L125). CG3's "3 percent of the lift" has no meaning for a swing (finding C04-R13). Geometry is marked, never pixels. A roller circle counts when its centre is an accepted point and its radius is the typed roller radius. The pressure angle is calculated, not measured on a drawing (as C03-R5).

### 3.7 Construction contract (master L3)

The learner builds the pitch curve and the cam; the application draws only what it says it draws. Equal-aspect mathematical coordinates in mm with a scale bar (CF1); no physical print scale is claimed (master L3). Each tool has a form and a keyboard route; undo and redo for every step.

**Required tools** (plan CG2, with two additions):

| Tool | What it makes | Used in |
|---|---|---|
| Circle about a point, typed radius | Base circle, prime circle, pivot circle; the arm's arc about a pivot station; roller circles | K1, K3, K5 |
| Line from O at a typed angle, measured clockwise from a drawn line through O | Station lines for the pivot | K2 |
| Mark the crossing of two drawn curves (added: CG2's "mark a point" must snap to a crossing for the geometry to be exact, finding C04-R5) | Pivot stations (station line with pivot circle); zero-swing points (arm's arc with prime circle) | K2, K3 |
| Turn a point about another point by a typed angle, counter-clockwise positive (added: CG2 has no way to set the arm at the station's swing, finding C04-R5) | Station point (zero-swing point turned about its pivot station by λ) | K4 |
| Measure: distance from O, angle between two lines (ungraded) | Checking | any |
| Mark a point; undo; redo | | all |

**Steps.** K1 draw the base, prime and pivot circles. K2 draw the line from O through the pivot and eleven more at 30° steps clockwise from it (counter-clockwise for the clockwise what-if); mark each pivot station where its line crosses the pivot circle: the pivot carried round. K3 at each pivot station draw the arm's arc (radius L) and mark where it meets the prime circle: the roller's centre at zero swing. K4 turn that point about its pivot station by the station's swing λ (read from the swing diagram), away from the cam centre: a point of the pitch curve. "Draw the pitch curve": the application joins the learner's points and labels it "drawn through your points". K5 draw a roller circle at each point. K6 "Draw the cam": the application draws the curve touching the learner's circles from inside, labelled "drawn from your circles"; the model's cam may then be revealed on request for comparison (master L3: no answer before a requested reveal).

**Marking.** Assessment item C04-P103 marks K4 points by 3.6. The Experiment's construction (activity 2) and the Solved problems' constructions give feedback per step and are not scored (X7).

### 3.8 Recap (route `summary`)

| Item | Content |
|---|---|
| Layout | cos ψ0 = (c² + L² − Rp²)/(2cL); the roller's centre on an arc about the pivot; arc = L × swing; the distance from the cam centre by the cosine rule |
| Inversion | Hold the cam; carry the pivot round against the turning; strike the arm's arc; turn the arm up by the swing |
| Cam | The curve touching every roller circle from inside, along the normal; it can be made only where the pitch curve's convex radius exceeds the roller |
| Pressure angle | Measured from the line at right angles to the arm; tan φ = (L − c cos ψ ∓ Lλ′)/(c sin ψ), − for a counter-clockwise cam, + for clockwise; not zero on a dwell unless the arm is square to the line from the cam centre to the roller's centre |
| Setting out | A slower stroke or a smaller swing lowers the pressure angle; check the largest value of each stroke |
| Take-away (draft) | "A swinging follower needs its own cam, and its own choice of which way the cam turns." |
| Limitations | Perfect parts, always in contact; the arm's own shape is not checked against the cam; no forces, springs or wear |
| Misconceptions corrected | (a) to (g) of 1.3, one line each |
| Glossary | The terms of plan 4.3 used in C04, plain word first |
| Next | C05 Cam design constraints, shown with its real status (master U8) |

A printable sheet holds this table (master E2, U8).

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7). Only differences and content details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern stage-first: primary slot the cam, pivot, arm and roller (true shape, CF1), secondary the swing diagram (CP1). Activity row (three names), instruction, stage (cam left, diagram right at a main width of 900 px or more; stacked, cam first, below 900 px), observation, five controls (V2). Mobile order: instruction, cam, diagram, observation, controls, More. Essential controls: the cam handle, Play/Pause, Reset this, the activity's action, More, Next. Advanced (in More): station step buttons, exact angle field, the tables of 3.3, equations, the pressure-angle plot, the rates at the declared speed, the construction tools (3.7), "Change the follower" |
| Parameter schema | 2.6. No numeric field on entry. "Change the follower" (More) shows pivot distance, arm, base circle, roller and swing (whole mm and degrees) and a link "Change the motion" that opens C02's angle and law fields; commit on Enter or blur recomputes (master U4); the sentences of 2.8 for invalid drafts. Hidden effective values (all keys of 2.6, and the fixed lift passed to C02) are listed in More and in the export |
| Cam drawing | Base circle thin solid, prime circle short dashes, pitch curve long dash and dot, cam thick solid (CF2); the pivot circle thin dotted; the pivot as a filled ring, the arm as a thick line from pivot to roller centre, the roller as a circle. Drawn from the model's points (2.9), never by the renderer's own geometry (master U7, A3). A turned-back stretch is dotted in the warning colour, labelled "cannot be followed"; a sharp point is marked with a small ring. Scale bar in mm; equal scales; no physical print scale claimed |
| Held-cam view | "Hold the cam" (CF4): the cam stops; the pivot, arm and roller are carried round against the turning from station to station along the pivot circle; earlier positions stay as faint copies; "Let the cam turn" goes back. Both views show the same model values |
| Swing diagram | λ in degrees against θ, 0° to 360°, ticked every 30°, strokes named (CP2); range 0 to the swing plus 5°; the dot at the cursor matches the arm (CF3). A second axis, arc travel in mm, in More |
| Pressure-angle plot | In More (activity 3): φ against θ, fixed range −40° to +40° for every case of activity 3 (the largest is 27.4°, c04 L28), the side in words ("push leans away from the pivot" above, "toward the pivot" below); both directions of turning on one plot after Reverse the cam, in two line patterns with labels (CP7). In "Change the follower" the range is the case's largest size rounded up to the next 10° |
| Rates | In More: angular velocity and acceleration of the arm and the roller centre's speed along its arc, "Shown for a cam speed of 200 rev/min" (CC5); worked out from C02's shapes (2.4) |
| Playback | Play turns the cam at one turn in 6 s on screen, labelled as slowed down (the rates use the declared speed, V5). The cursor wraps at 360°. Drag to turn; arrow keys 5°, Page Up and Page Down 30°, step buttons 1°; a move that would pass a join stops on it once; a drag released within 0.5° of a join snaps to it. Entry paused at θ = 0 (X8) |
| Visualisation policy (U7) | `2d-only` (the starter's proposal, plan CV1): a plate cam and a swinging arm on parallel axes are plane figures; depth adds nothing to the construction or the angles. No 3D dependency or asset. No Plant visit (CD-8) |
| Construction | 3.7: forms and keyboard routes for each tool; each placed object is listed in an accessible list with its values in mm and degrees; undo and redo; curves the application draws through the learner's objects are labelled as such. Marking by geometry (3.6) |
| Compare, feedback, saved observation | Activity 3 compares the two directions on fixed axes; the changed input (direction) is named in the caption (master U5). Observations follow X6 and X7; a learner note may be saved with the run (master E1) |
| Accessibility | Every curve has a text equivalent (the station table); the pressure angle is given as size and side in words; colour is never the only cue (CF2); the construction is fully operable by keyboard and forms (master L3, U6) |
| Invalid and recovery | Sentences of 2.8; previous result labelled "previous" and export disabled until a valid commit (master U4); Reset this always visible (X4) |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "C04"; `modelId` "c04-swinging-roller-cam"; `modelVersion`; `schemaVersion` 1; `contentVersion`; `conventionId` "C-xy-ccw-v1"; `parametersSI` (every key of 2.6, with the program in full); `solverConfig` `{ method: "closed form and bisection", modelC02: "0.1.0" }`; `assumptions` (the list of 2.1 row Assumptions); `runId` (SHA-256 of the canonical snapshot, master S2); `upstream` (C02's `modelId`, `modelVersion`, the program's own `runId` and the fixed lift passed to C02, which has no effect); `status` (`valid`); `outputs` (every run output of 2.7); `sampling` (coordinate "theta", unit "rad", the angles exported, joins as two rows); `construction` (when the learner built one: each object with its tool, inputs and result in SI, in order; never a score); `learnerNote`; `createdAt`. No personal data.

**CSV** (the sample table, one row per sample; a join gives two rows): headers `row,theta_deg,theta_rad,side,swing_rad,swing_deg,swing_slope,swing_slope2,arm_rad,centre_x_m,centre_y_m,radius_m,arc_m,pivot_station_x_m,pivot_station_y_m,pitch_x_m,pitch_y_m,pressure_angle_rad,pressure_angle_deg,pitch_curve_radius_m,pitch_curve_radius_status,profile_x_m,profile_y_m,profile_r_m,travel_rate_m,turns_back,angular_velocity_rad_per_s,angular_acceleration_rad_per_s2`. `side` is `before`, `after` or empty; `pitch_curve_radius_m` is empty with status `not-convex` where the pitch curve is not convex (never a large number); `turns_back` is `yes` or `no`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, −, @ are prefixed with an apostrophe; numeric cells are never prefixed. The JSON record is the metadata companion of the CSV (master E2).

**Print record:** objective, the follower's layout and the program, the drawing at the cursor with its scale bar, the learner's observation, results (station table, largest pressure angles in the direction shown, the smallest pitch radius and the verdict), assumptions (C04-C7), conclusion (the activity's observation sentence).

**Import:** re-validate and re-solve under the current models of C02 and C04; reject unsupported versions, out-of-domain values and imported results or scores (master E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the two reference scripts, never from an application model (master S4). Lengths in mm and angles in degrees only for reading; the model takes SI. Tolerance: 2.9. Full-precision values are in c04 output at the lines cited; the chapter output's printed digits are cited where it holds the value (all 306 checked values agree, c04 L203). Chapter lines cited only for their wording or the chapter's own agreement figures (ch04 L196, L236, L381) were read, not digit-checked. Unless stated, the case is the preset: pivot 85 mm left of O, arm 75, base 30, roller 10, swing 15°; rise 120° SHM, dwell 60°, return 90° SHM, dwell 90°; cam counter-clockwise; 200 rev/min.

| ID | Effective inputs and query | Expected outputs or status | Source (line) and independent method | Purpose |
|---|---|---|---|---|
| C04-F0 | Starter hand-check: P = (0.08, 0) m, L = 0.03 m, ψ = π, θ = 0 | Roller centre (0.05, 3.7e-18) m, inside atol of the starter's (0.05, 0); in the CC4 layout the same check is P = (−0.08, 0), ψ = 0, centre (−0.05, 0) m, on the line of centres | c04 L4, L5 (A against the point turned about P); ch04 L7 (plan H-04, H-08) | Starter check kept; executed 22 December 2026, correct as a formula check (finding C04-R1) |
| C04-F1 | Preset station table, 0° to 330° every 30°, plus 41° and 222° | Swing 0, 2.1967, 7.5, 12.8033, 15, 15, 15, 11.25, 3.75, 0, 0, 0°; distances 40, 42.8748, 49.7936, 56.6510, 59.4664 (three), 54.6508, 44.9055, 40 (three) mm; φ 0, −11.6382, −10.1625, 0.3254, 12.5370 (three), 25.9813, 23.8142, 0, 0, 0°; ρp 89.3322 (after), 63.2484, 48.2306, 43.4627, 59.4664, 59.4664, 36.1580 (after), 41.4065, 60.8387, 40 (three) mm; cam distances 30, 33.2471, 40.3319, 46.8575, 49.4664 (three), 45.1367, 35.6933, 30 (three) mm | c04 L12 to L25 (A against B1, c04 L193 to L198); ch04 L200 to L211, L218 to L229 | LO1, LO2 nominal |
| C04-F2 | Preset, largest pressure angle per stroke | Rise −12.556402571689379° at 40.99774429695047°; return 27.359145768192977° at 222.16426248821253° | c04 L27, L28 (A roots against B1 golden search, 8.6e-12 rad, c04 L192); ch04 L212, L213 | LO3 peak |
| C04-F3 | Preset at 30°: cam point against "roller centre less Rr along the radius" | 33.24705790073908 mm against 32.87480347289327 mm | c04 L34 | Misconception (f) |
| C04-F4 | Full swing and the right triangle | 59.46636633310555 mm (gain 19.466366333105547), arc 19.634954084936204 mm; 40² + 75² = 85² = 7225, φ = 0 at the start | c04 L29, L30 (cosine rule against the turned point, 4.7e-16, c04 L190); ch04 L215, L216 | LO1, misconception (b) |
| C04-F5 | Preset smallest convex pitch radius | 36.157988239340845 mm at 180° (after); cam 26.157988239340845 mm; least σ 30.00000000000003 mm/rad; follows | c04 L31 to L33 (B1 three-point circles 36.15798858994525); ch04 L214 | LO2 verdict |
| C04-F6 | Rates at 200 rev/min | ω 20.943951023931955 rad/s; rise 0.1 s, return 0.075 s; rise 4.112335167120566 rad/s, 129.19281950124926 rad/s², 0.30842513753404244 m/s, 9.689461462593693 m/s²; return 5.483113556160754 rad/s, 229.67612355777644 rad/s², 0.41123351671205655 m/s, 17.22570926683323 m/s² | c04 L42 to L47 (closed form against B1 differences, 1.5e-7 relative, c04 L191); ch04 L232 to L234 | LO1 rates; edge E1 |
| C04-F7 | Rates at 60° | Swing 7.5°, 4.112335167120566 rad/s, 7.9e-15 rad/s² (zero; absolute tolerance) | c04 L48; ch04 L235 | Zero value |
| C04-F8 | Preset turned clockwise | Rise 22.866619462120898° at 67.57369609867554°; return −17.728642407839878° at 237.27926281669343°; smallest convex pitch radius 35.60795601515834 mm at 189.584°; follows | c04 L35 to L40; ch04 L230, L231 | Direction what-if |
| C04-F9 | Start layout | ψ0 28.072486935852975° (cosine rule) and 28.072486935852954° (crossing circles); centre (−18.823529411764724, 35.29411764705885) mm; angle O–C–P 90.0° | c04 L10; ch04 L197, L198 | Starting direction, two methods |
| C04-F10 | C04-P003 (plan P1) | ψ0 22.388124034360903°; table c04 L54 to L65 (swing 6.129021432422721° at 60°, 13.870978567577277° at 90°, 10.000000000000004° at 240°; φ −13.478773186149212° low dwell, 7.999394591839302° high dwell); peaks −27.61038100202235° at 54.366°, 26.52132676825348° at 238.065°; full swing 81.69282603679059 mm, gain 34.69282603679059, arc 34.90658503988659 mm; smallest convex pitch radius 47.0 mm on the low dwell; follows | c04 L51 to L72; ch04 L237 to L255 | Practice, all methods |
| C04-F11 | C04-P003 rates at 200 rev/min | Rise 5.585053606381854 rad/s, 140.36770703771532 rad/s²; return 6.981317007977321 rad/s, 219.32454224643035 rad/s² | c04 L73, L74 (B1 differences) | Practice rates |
| C04-F12 | C04-P004 (plan P2) | Swing 0.26666666666666666 rad = 15.278874536821952°; ψ0 23.374788265890846°; full swing 68.82928873224327 mm, gain 23.82928873224327 mm | c04 L75 to L77; ch04 L257 | Arc to swing |
| C04-F13 | C04-P005 | At 60°: −10.16247002356524° and +22.60591682525622°; at 210°: 25.9813113380951° and −8.197758045059949°; top dwell 12.536959252494965° both | c04 L78 to L81 | Direction effect |
| C04-F14 | C04-P006 | Clockwise: 21.74004271274225° at 80.351°, −31.98371622928033° at 254.768° | c04 L82 to L84 | Practice, direction |
| C04-F15 | C04-P007 | Return 90°, 105°, 120°: 27.359145768192977°, 24.814649491584056°, 22.86661946212089° | c04 L86 to L90 | LO4 worked |
| C04-F16 | C04-P008 | Rise 150°, 165°, 180°: 27.61038100202235°, 25.95778481956686°, 24.563383071792202°; return 26.5213…° each | c04 L91 to L94 | LO4 practice |
| C04-F17 | Preset with a 40° return | Smallest convex pitch radius 13.948046625844167 mm at 180°; least σ 16.832176809447777 mm/rad; follows | c04 L107 to L110 | Verdict `follows` near the limit |
| C04-F18 | Same pitch curve (prime 40), 30° return, roller 8, 8.742953386842652, 8.741953…, 8.743953… mm | Least σ 5.053296788347823, 6.9e-15 (**sharp point**), +0.006801633693105658 (follows), −0.006801633693084841 mm/rad (turns back) | c04 L111 to L114 | Boundary `sharp-point` on both sides |
| C04-F19 | Preset with a 30° return (roller 10) | Smallest convex pitch radius 8.742953386842652 mm at 180°; least σ −8.549970597841613 mm/rad; **turns back** 180.0° to 181.70803964988298°; drop test held off 0.0087, 0.0069, 0.0224, 0.0 mm of arc at 180°, 181°, 182°, 185° | c04 L102 to L106 (B2 drop test independent of the formulas) | Named state `turns-back` |
| C04-F20 | Property: the cam is Rr from the pitch curve at every degree | Largest error 5.204170427930421e-18 m | c04 L148 | Envelope property |
| C04-F21 | Swing 10°, 15°, 20°, 25° on the preset angles | Rise 8.8262°, 12.5564°, 16.0588° (at 120°, the dwell value), 19.4024° (at 120°); return 20.1141°, 27.3591°, 33.2108°, 37.9919° | c04 L95 to L99 | Largest value at a stroke end (finding C04-R9) |
| C04-F22 | C04-P101 | 23.829751346615772°; 66.91728670615207 mm; four slips rejected | c04 L117 to L119 | Assessment LO1 |
| C04-F23 | C04-P102 | 13.36901521971921°; 55.412685840687075 mm; start 15.294371992090381°; four slips rejected | c04 L120 to L123 | Assessment LO1 |
| C04-F24 | C04-P103 | Points (16.510260627369767, 44.52839944378598) and (−12.91709000727114, −38.6280308460635) mm; band 2° and 0.5864306286700948 mm; three slips each rejected | c04 L124 to L126 | Assessment LO2 (construction) |
| C04-F25 | C04-P104 | 33.24705790073908 mm, judged within 0.1 mm; slips 32.87480347289327 and 33.05374806441538 rejected | c04 L127 to L129, L208 to L210 | Assessment LO2 |
| C04-F26 | C04-P105 | 22.879362427749392° at 60°; 20.14879920503355° at 210°; three slips each rejected | c04 L130 to L132 | Assessment LO3 |
| C04-F27 | C04-P106 | Counter-clockwise rise 27.360930508918692°, clockwise 15.94694787021393°; top dwell 4.703365731901981° (both directions); low dwell 15.855625476520107° | c04 L133 to L136 | Assessment LO3 |
| C04-F28 | C04-P107 | Arcs 19.54768762233649 and 22.340214425527417 mm; top dwell with 16°: 2.864505270783661° | c04 L137 to L140 | Assessment LO4 |
| C04-F29 | C04-P108 | Return 90°: 33.210785149517385°; return 120°: 28.086726940407704° | c04 L141 to L144 | Assessment LO4 |
| C04-F30 | Seam: the cam point at 0° and 360° | (−14.117647058823547, 26.47058823529414) and (−14.117647058823554, 26.470588235294137) mm | c04 L149 | Seam |
| C04-F31 | No zero tangent | |V|/(c sin ψ) ≥ 1.0 over 3600 angles of four cams | c04 L150 | Starter boundary "zero tangent" (finding C04-R2) |
| C04-F32 | Start of the rise on three layouts | c² − L² − Rp² = 0, 2191, 1836 mm²; φ at the start 0.0°, −13.478773186149212°, −15.855625476520107° | c04 L151 to L153 | Right-triangle rule |
| C04-F33 | Dwells in both directions | 12.536959252494965° at 150° and 0.0° at 300°, equal both ways and equal to atan2(L − c cos ψ, c sin ψ) | c04 L154, L155 | Symmetry, misconception (e) |
| C04-F34 | Joins of the preset, 1e-9 rad either side | φ continuous (differences below 6e-8°); ρp 40 → 89.3322, 43.6418 → 59.4664, 59.4664 → 36.1580, 2191.5051 → 40 mm; σ 30 → 35.5223, 45.8403 → 49.4664, 49.4664 → 43.0201, 39.8175 → 30 mm/rad | c04 L156 to L159 | One-sided values (finding C04-R14) |
| C04-F35 | Invalid and boundary inputs (20 cases) | As printed: `valid` (preset, clockwise, arm 45.001 mm, pivot 45 arm 20 swing 30°), `unknown-direction`, `unknown-key`, `missing-key`, `not-a-number`, `arm-cannot-reach` (three), `arm-past-line-of-centres`, `swing-range` (two), `pivot-inside-cam` (two), `unsupported velocity-step-with-roller`, C02's `angles-sum`, `base-range`, `roller-range` | c04 L161 to L181 (rules restated in `validate()`) | 2.6, 2.8 |
| C04-F36 | Domain corners: swing 60°, rise 10° SHM, return 340° CYC, pivot 300, arm 60, base 200, roller 50; swing 0.5°, rise 340° CYC, return 10° P345, preset layout | Both valid. Largest φ 71.84625799779212° and 52.812961130197635°, least σ −1437.8130678699267 mm/rad, turns back; largest φ 0.49597526428052546° and 10.133118037754976°, least σ 0.3573805059766885 mm/rad, follows | c04 L182 to L186 (rules of 2.6 in `validate()`) | Domain corners |
| C04-F37 | Frame: inversion | The cam-frame pitch point turned forward by θ is the ground roller centre (3.5e-18 m) | c04 L6 | Frame (2.2) |
| C04-F38 | Two-method agreement and chapter digits | The twelve figures of c04 L189 to L200; 306 of 306 cited chapter values print the same digits | c04 L188 to L203 | Evidence of 2.9 |

Coverage of the template's categories: ordinary and source-style C04-F1, C04-F10 to C04-F16, C04-F22 to C04-F29 (new numbers, no source); independently derived nominal C04-F0, C04-F1, C04-F2, C04-F4, C04-F9; limit and zero C04-F7, C04-F18, C04-F36; invalid cross-field C04-F35 (`arm-cannot-reach`, `arm-past-line-of-centres`, `pivot-inside-cam`, `velocity-step-with-roller`); singular and event C04-F18, C04-F19, C04-F34; seam C04-F30; symmetry and property C04-F20, C04-F31 to C04-F33; named states C04-F18, C04-F19; grid convergence: not applicable (closed form); exact against approximate: the drop test (B2) against the closed form, C04-F19, C04-F38; branch: none (one cam point per θ).

### 5.2 Properties and browser scenarios (for T2/T3; none executed)

Model tests at T2: every fixture of 5.1; property tests over 3600 cam angles for both directions, the three layouts of C04-F32 and every law pair allowed by 2.6: the cam is exactly Rr from the pitch curve; the pitch point turned forward by δθ is the ground roller centre; (3) equals the angle of the numeric normal; |V| ≥ c sin ψ; |φ| < 90°; dwell values are equal in both directions; φ at the start is zero exactly when c² = L² + Rp²; σ has the sign of the numeric travel along the drawn cam; the verdict is `turns-back` exactly when some σ < 0 and the drop test is then held off somewhere; E1's swing equals Λ times C02's s/h₀ for any h₀ in C02's domain; no output is NaN or a fabricated number; `pitchCurveRadius` is `not-convex` exactly where 1 − δα′ ≤ 0. Sentence tests: every number in a sentence of 2.8 and 3.3 equals the model's value formatted by 2.7. Construction tests: each tool's result against the exact geometry; the marking of 3.6 accepts the expected points of C04-F24 and rejects each slip. Browser scenarios at T3: entry state, the three activities, Hold the cam, Reverse the cam, the roller choice of activity 2 More with its sentences, each invalid sentence of 2.8 and its recovery, the construction by keyboard alone, JSON and CSV export and re-import, at 320, 768 and 1280 px.

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.5). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.4 Traceability

| Objective | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C04-C1, C04-C2 | C04-A001 | C04-P001, C04-P002; C04-P004, C04-P003 | C04-P101, C04-P102 | C04-F0, C04-F1, C04-F4, C04-F6, C04-F7, C04-F9 to C04-F12, C04-F22, C04-F23, C04-F37 |
| LO2 | C04-C3, C04-C4 | C04-A002 | C04-P001; C04-P003 | C04-P103, C04-P104 | C04-F1, C04-F3, C04-F5, C04-F10, C04-F17 to C04-F20, C04-F24, C04-F25, C04-F30, C04-F31 |
| LO3 | C04-C5 | C04-A003 | C04-P001, C04-P005; C04-P003, C04-P006 | C04-P105, C04-P106 | C04-F2, C04-F8, C04-F10, C04-F13, C04-F14, C04-F26, C04-F27, C04-F32 to C04-F34 |
| LO4 | C04-C6 | C04-A003 (More) | C04-P007; C04-P008 | C04-P107, C04-P108 | C04-F15, C04-F16, C04-F21, C04-F28, C04-F29 |

Distinct numerical methods and their cases (master L2): starting direction and full-swing distance, worked C04-P001, practice C04-P003 and C04-P004; swing from an arc, worked C04-C2 check and C04-P001 step 8, practice C04-P004; pitch point by inversion, worked C04-P001 steps 2 and 3, practice C04-P003 (swing column); roller touching point, worked C04-P001 step 9, practice C04-P003 (cam column of c04 L54 to L65); pressure angle, worked C04-P001 steps 4 to 6, practice C04-P003; direction of turning, worked C04-P005, practice C04-P006; rates, worked C04-P002, practice C04-P003; setting out to a limit, worked C04-P007, practice C04-P008.

### 5.5 Reconciliation with the other specifications (revision 0.3)

| ID | From | Asks of C04 | Verdict | Where |
|---|---|---|---|---|
| C04-Q1 | C02-Q3, C02-Q4 (C02 revision 0.3) | Read the swing from the lift-free `shape` outputs instead of scaling a nominal lift | Adopted | 2.4, 2.7, 4.1; (4). The reference run computes the laws itself, so its numbers are unchanged; one printed label changes |
| C04-Q2 | C03-Q1 and C05 2.5 (K1) | One name for the pitch curve's radius of curvature across C03 and C04 | Adopted | 2.7, 4.1: `pitchCurveRadius`, `leastPitchCurveRadius`; defined only where convex, as C03 |
| C04-Q3 | C05 2.10 (candidate edge: `pressurePeaks`, the radius, `profileVerdict`, least `travelRate`) | Export these | No change needed | 2.7, 2.10; only the radius's name changes (C04-Q2) |
| C04-Q4 | C01-Q4, C01-Q5 | C01 records C04's use of the cam frame; a shared inversion module | No change needed; not a C04 matter | C04-R17 stands |
| C04-Q5 | C03-Q4 | Nothing computed for C04 | No change | — |

Found while writing the runtime draft (wave 1, 24 December 2026).

| ID | Gap | Settled as |
|---|---|---|
| C04-T1 | The reference read the least σ from a 2000-step grid, so the two domain corners of C04-F36 were not accurate to the tolerance of 2.9 (worst: 2.6e-9 m per radian) | The reference now refines each grid minimum by bisection on a central difference. Only c04 L184 and L186 changed; no line moved. Fixtures regenerated and 5.1 updated. No tolerance was loosened |
| C04-T2 | 2.6 names no keys inside `program`; the fixtures use keys with unit suffixes, give no cam speed except where rates are asked, and give C04-F35 in degrees | `program` is C02's `parametersSI` with `lift` replaced by `swing` (rad); every key is required, the cam speed included. The test maps the fixture keys and supplies 200 rev/min where a fixture gives none |
| C04-T3 | 2.8 gives one sentence shape for the learner's field ranges; 2.6 makes the model's ranges wider | The model's `pivot-range`, `arm-range`, `base-range`, `roller-range` and `swing-range` messages state the model ranges; the form gives the field sentence with the same codes. A refused program carries C02's code, with its field names prefixed `program.` |
| C04-T4 | 2.7 names a state that master S2 does not have (`not-convex`), and 2.8 gives no diagnostic codes for the two verdicts | `pitchCurveRadius` where not convex has status `unsupported`, reason `not-convex`. A run that comes to a point or turns back is `valid` with a diagnostic `sharp-point` or `turns-back` carrying the 2.8 sentence; its {ρp} is the smallest convex radius of the turn |
| C04-T5 | 2.7 does not say which side of the pressure angle is meant by its "side", and the reverse of the cam changes it | `side` is `away-from-pivot` for φ > 0, `toward-pivot` for φ < 0 (2.2) |
| C04-T6 | The manifest (master S5) requires `estimatedMinutes` as a positive whole number and one `difficulty`, and a page prints the figure. 1.1 gave no study time and gave a range of difficulty; master L1 asks the Introduction for an estimated effort | `topic.ts` and 1.1 carry 45 minutes `[New]`, a labelled planning estimate that has not been measured. This provisionally reverses the earlier position that no figure is recorded before a student test; master U2's rule against an invented duration concerns the approved duration in the title bar. Difficulty is `intermediate`. For the owner to confirm or replace |
| C04-T7 | 3.6 gives no answer margin for rates or times | Provisional: 1 percent plus 0.0002 s, 0.02 rad/s, 0.5 rad/s², 0.002 m/s and 0.02 m/s². For the owner to confirm or replace |
| C04-T8 | Two wrong-answer replies of 3.4 lie inside the answer margin of the right answer: the arc (34.91 mm) for the gain (34.69 mm) in C04-P003, and the arc added to the radius (69.00 mm) for the full-swing distance (68.83 mm) in C04-P004 | Neither has a reply of its own; the general reply for that box says the same thing. The manuscript was corrected to match. The answer margin was not tightened |
| C04-T9 | The manuscript printed c sin ψ = 49.44 mm at 60°; the value is 49.447 mm | Corrected to 49.45 mm in 3.4 and the manuscript. No marked answer changes |
| C04-T10 | Lesson form left open by 3.2 to 3.5 | Provisional, as the gear topic G01: six sections; one quick check per concept and none on the limits card; four worked and four practice problems shown in pairs; the screen shows the hints of a problem one at a time; C04-P103 asked as two distances from the cam centre until the construction screen places points |
| C04-T11 | 3.7 asks for drawing tools (arcs from the pivot, circles, roller circles) with redo, and for the cam drawn from the learner's circles | Built under More of activity 2 and of each problem’s cam: the pivot stations are drawn for the learner with the arm’s arc from the chosen one; the learner places each point by distance and direction, with undo, redo and clear; a curve through six or more points; roller circles at the points; and the cam drawn from them, the roller radius inside the curve, labelled as the learner’s own. The model’s curves appear only on request (revision 0.4). With twelve exact points the drawn cam stays within 1.5 mm of the model’s cam (a test holds this) |
| C04-T12 | 3.3 and section 4 ask for a link "Change the motion" to C02's angle and law fields | The stroke angles and laws are fields of "Change the follower", with the direction of turning |
| C04-T13 | Section 4 asks for a sharp point marked with a small ring, arc travel on a second axis and the side of the pressure angle in words on the plot's axis | A small ring marks a sharp point of the cam (revision 0.4). The shared plot has one axis: no second axis for the arc travel, and the two sides of the pressure angle are written under the plot |
| C04-T14 | 3.3 gives the middle roller of the short-return choice as 8.74 mm | The choice uses the model's least pitch-curve radius (8.743 mm), shown as 8.74 mm; 8.74 mm exactly would still follow |
| C04-T15 | Section 4.1 asks for export (JSON, CSV, printable record), saved learner notes and progress marks | An activity whose action has been done is marked “explored” while the page is open (revision 0.4). Export (JSON, CSV, printable record) and saved learner notes are not built: they need the shared and application work of master E1, left for the qualification stage |
| C04-T16 | A dotted stretch of the cam that cannot be followed can be shorter than a millimetre and cannot then be seen | It is also ringed in the error colour |
| C04-T17 | 3.4 and 3.5: each problem opens its exact case in the lab | Built (revision 0.4): a worked example links to its cam at once; a practice problem after a right answer or once its solution is open, and a question after a right answer, because the lab shows what is asked (R28). C04-P004 and C04-P102 give an arm and an arc only, not a motion, so they have no link; C04-P107 has a link for each of its two swings. The Experiment shows the cam without the guess, with the hold and reverse controls, the construction tools, the plot of both directions and the values |
| C04-T18 | 3.3: activity 3 is done, and its observation given, after the cam has been turned through both strokes in each direction | Built (revision 0.4): the observation of activity 3, its mark as explored and, without a guess, the plot of the two directions wait until the cam has been turned through the rise and the return in each direction |
| C04-T19 | 5.1: C04-F38 | It compares a count of the reference file with a number typed in the test and runs no model code; it is a record of the reference scripts' own agreement |
| C04-T20 | Section 4: the swing diagram is ticked every 30° with its strokes named | Built (revision 0.4): ticked every 30°. The shared plot has one axis of numbers, so the four parts and their angle ranges are written under the plot, the one at the cursor marked |
| C04-T21 | Section 4: playback is labelled as slowed down, and a drag released near a join snaps to it | Built (revision 0.4): the screen says how many times slower than the real cam it turns, and a drag released within 0.5° of a join ends on it |
| C04-T22 | Section 4: the More of the experiment gives the arm's angular acceleration and the speed of the roller's centre | Built (revision 0.4): a table under More gives the largest angular velocity and angular acceleration of the arm and the speed of the roller’s centre on each stroke at the cam speed given; its values agree with fixture C04-F6 |
| C04-T23 | Section 4: hidden effective values are listed in More | Built (revision 0.4): every value in use is listed under More, the lift of 50 mm that only reads the shape of the motion included |
| C04-T24 | 3.5: one question at a time | The shared assessment page shows all the questions |
| C04-T25 | Section 4: "Next" shows C05 with its real status | Not built in the shared pages |
| C04-T26 | Some view tests compare sentences and cells with values typed into the test | They agree with C04-F1, F2, F4, F6, F8 and F19; left as they are |
| C04-T27 | Rb, Rr and Rp are written without subscripts | Unicode has no subscript b, so the three are written alike; a limit of the shared text pages |
| C04-T28 | Some working lines of the written problems only combine printed figures: 90° − γ, the sum of two angles, L λ′ as arm times slope, arm times angular velocity or acceleration, a difference of two distances | Arithmetic in `content.ts`, not model outputs; `tests/content.test.ts` compares the printed figures with the fixtures and checks that the sums repeat |
| C04-T29 | 3.3: activity 3 opens with an unmarked guess, but More drew both directions of turning before anything was done | The plot of the two directions is shown after a guess, or once the action of activity 3 is done: the cam turned through both strokes in each direction (C04-T18, revision 0.4). The guess stays optional |
| C04-T30 | 3.6: points placed by the learner kept their verdicts when a law or the top wait was changed, so they described another cam | The construction starts again whenever anything that shapes the curve changes |
| C04-T31 | 3.6: the construction panel told the learner to strike the arm's arc, which the drawing does itself | Reworded: the arc from the chosen pivot is drawn, and the learner marks the point on it |
| C04-T32 | The sections on the run record gave the solver configuration as empty, while the run adapter records the method name and the C02 version (ruling R35) | Kept: the adapter's snapshot check takes exactly what it records and refuses the empty record, any other key and any other value, so a recorded run replays; a test now holds it, and the sections say what is recorded. The model's own `solve` takes parameters, not a snapshot |

## 6. Findings

Found while writing this file. None changes a number of the chapter plan, C01, C02 or C03; none of them is edited (brief).

| ID | Against | Finding | Disposition here |
|---|---|---|---|
| C04-R1 | Starter section 5 hand-check (P = (0.08, 0), L = 0.03, ψ = π); plan H-04, H-08 | Correct as a check of C = P + L(cos ψ, sin ψ): (0.05, 0) m to 3.7e-18 (c04 L4). The layout puts the pivot to the right with the roller on the line of centres, which CC4 excludes and 2.6 rejects (ψ must lie strictly between 0° and 180°) | C04-F0 keeps it as a formula check and states its CC4 mirror image |
| C04-R2 | Starter section 2 critical boundaries ("zero tangent, envelope singularity, wrong normal") | A zero tangent cannot occur in the domain: |V| ≥ c sin ψ > 0 (c04 L150). The normal's side follows from the direction of travel, n = δJV/|V|, so a "wrong normal" is a learner slip, not a model state (misconception f). The envelope singularity is the named state `sharp-point` and, past it, `turns-back` | 2.3, 2.5, 2.8; C04-F18, C04-F19, C04-F31 |
| C04-R3 | Plan CM1 (C05 owns "curvature of a pitch curve") against plan 6.4 heading 6 (C04 prints the smallest convex radius) and C03-R2 (C03 does not show pitch curvature) | Computing a swinging pitch curve's radius needs C04's V and V′; C05 cannot compute it without re-deriving C04's geometry. C03 and C04 now treat curvature differently | C04 owns ρp of its own curve as a model output (2.10 item 4); C05 owns the design test. The chapter SSOT should choose one rule for both: each geometry owner exports ρp (recommended), or neither does |
| C04-R4 | C02 SSOT finding C02-R9 | C02's program takes a lift in metres; C04 needs a swing in radians | Settled at revision 0.3: C02's lift-free `shape` outputs (C02-Q3) times the swing amplitude (2.4, (4)) |
| C04-R5 | Plan CG2 tool list | No tool turns a point about another point (needed to set the arm at each station's swing), and "mark a point" does not say that it snaps to the crossing of two curves (needed for exact pivot stations and zero-swing points) | Two tools added (3.7) |
| C04-R6 | Plan section 6 (two worked and two practice per topic) and master L2 | The direction of turning has no case of its own and setting out to a limit (LO4) has none | Added C04-P005 to C04-P008 (5.4) |
| C04-R7 | Plan LO4 ("set out a swing sequence that meets a stated limit on pressure angle") and the starter's driving task, against CM1 and CD-10 (searches and the limit line are C05's) | The objective is a design task that overlaps C05 | Kept in C04 as checking offered candidates; no search tool, no limit line on the plot (1.4, 3.3) |
| C04-R8 | Plan 6.4 heading 6 table ("Pressure angle (size)") and heading 5 | The plan gives tan φ = (n·a)/(n·(k × a)) but no sign words; the angle changes sign during the rise (−11.6° at 30°, +12.5° at 120°, c04 L13, L16) | 2.2: positive leans away from the pivot; learners see size and side in words |
| C04-R9 | Plan 6.4 heading 6 ("12.6° at 41° on the rise, and 12.5° again at the top") | True on the preset; with a 20° or 25° swing the rise's largest value is the dwell value at its end (16.1° and 19.4° at 120°, c04 L98, L99). A search that skips stroke ends would miss it | 2.9 includes stroke ends as candidates; C04-F21 |
| C04-R10 | Plan 6.4 heading 5 (tangent λ′L(k × a) − k × C; "cam profile C − Rr n") | The tangent is for a counter-clockwise cam only; for the clockwise what-if the second term changes sign, and so does Lλ′ in the pressure angle | 2.3 with δ; C04-F8, C04-F13 |
| C04-R11 | Plan 6.4 (silent) | A uniform-velocity stroke gives the pitch curve corners that a roller cannot follow with this envelope | `unsupported velocity-step-with-roller` (2.6, 2.8, C04-F35) |
| C04-R12 | Plan CM4 ("an arm too short to reach the prime circle" is invalid) | The plan names the reach rule only. A swing past the line of centres and a pivot that the cam would reach are also impossible layouts; whether the arm's own body clears the cam is not modelled at all | Codes `arm-past-line-of-centres` and `pivot-inside-cam` (a proxy); arm clearance excluded (1.4) |
| C04-R13 | Plan CG3 ("within 3 percent of the lift in distance") | A swing has no lift in mm | 3 percent of the arc travel LΛ (3.6) |
| C04-R14 | Plan CC7 and CP4 | At acceleration-step joins ρp and σ jump (59.47 → 36.16 mm at 180° on the preset, C04-F34), and φ has a corner | One-sided values (2.5, 2.7) |
| C04-R15 | Plan 6.4 heading 6 and the chapter output (ch04 L249: pitch ρ 803.367 mm at 270° on P1) | Near an inflection ρp grows without bound and is not finite where the pitch curve is straight; a table can print a huge finite number | `pitchCurveRadius` is given only where the pitch curve is convex, with status `not-convex` elsewhere (2.7, 4.1); the smallest convex radius is what learners see |
| C04-R16 | Plan CM2 (grid plus golden-section search) and the chapter output (ch04 L254: P1's smallest convex radius "at 300.08 deg") | Peaks are roots of a closed-form dφ/dθ; and P1's smallest convex radius, 47.000 mm, holds on the whole low dwell (300° to 360°), so its location is a tie and "300.08" is a grid artefact | 2.9 uses roots and a golden refinement only for interior minima; ties are reported as "on the low dwell" (C04-F10) |
| C04-R17 | C03 SSOT 2.10 and C01 SSOT 2.9 (candidate consumers "C03 and C04 (names, trace point, Rp = Rb + Rr)") | C03 and C04 use the same inversion structure (V, n, σ = |V| − Rr(1 − δα′)) with different V; C04 also relies on C01's cam frame | No shared module until a second actual reuse (master A3); recorded for C01's next revision; C04 cites C01 and C03 as prose and imports nothing |

## 7. Working decisions awaiting the owner

The owner's direction of 22 December 2026 is to proceed on the plan's recommendations and ratify afterwards. Each decision below is used as recommended; reversing one is a local edit at the places named.

| Decision | Recommendation used | Where this file relies on it | If reversed |
|---|---|---|---|
| CD-1 (Cams is Chapter 4, `chapters/CH04-cams/`) | Yes | Paths in the header and every "ch04 Lnn" citation | Rename the paths |
| CD-2 (Chapter 1 rules X1 to X10, V1 to V8 apply) | Yes | 3.3, 3.2, 4 | Replace with master L1/L2 Guided and Explore modes |
| **CD-3** (layout: pivot on the left, roller above the line of centres, lift counter-clockwise; cam counter-clockwise) | Yes | 2.2 and every signed value; the construction steps; the direction what-if | Mirror the frame: signs of φ and directions of stepping flip; sizes do not change; re-run c04_reference.py |
| **CD-4** (declared speed 200 rev/min) | Yes | C04-P002, C04-P003 rates; 4 rates panel; C04-F6, C04-F7, C04-F11 | Rates scale by N/200 and (N/200)²; geometry unchanged |
| **CD-5** (the chapter cam as the preset shared by C02 to C05) | Yes | 2.6 defaults; 3.1 to 3.3; C04-P001, C04-P002, C04-P005, C04-P007; C04-F1 to C04-F9 | Replace the preset and re-run blocks 2, 3, 5 and 6 |
| CD-8 (no Plant visit for now) | Not now | 3, 4: `2d-only` | Add a station section |
| CD-9 (motion diagram shown with the cam on entry) | Yes | 3.3, 4 | Start with the cam only |
| **CD-10** (no pressure-angle limit line before C05) | Yes | 4 pressure-angle plot; LO4 kept as checking candidates (C04-R7) | Add the limit line and a sentence to C04-C6 |
| **Edge E1** (C04 takes its swing from C02's program through its `shape` outputs; not a plan decision) | Proposed here (C04-R4, C04-Q1) | 2.4, 2.10 item 5, 4.1 `upstream` | C04 would have to own a swing law, against P2 |
| **Pitch curvature ownership** (not a plan decision) | C04 exports ρp of its own curve (C04-R3) | 2.5, 2.7, 2.10 item 4, LO2 | C05 computes it instead, which needs C04's V and V′ as outputs |
| Chapter rules CC1, CC2, CC4 to CC6, CC8, CF1 to CF4, CP1, CP2, CG1, CM1, CM3, CM4, CV1 (proposals for the chapter SSOT, step CB-2) | Adopted as proposed, except CG2 (C04-R5), CG3 (C04-R13), CM2 (C04-R16) | 2.2, 2.5 to 2.9, 3.3, 3.6, 3.7, 4 | Edit the clause that cites the rule |
| Model scope of this file: uniform velocity `unsupported` (C04-R11); `arm-past-line-of-centres` and `pivot-inside-cam` (C04-R12); learner field ranges; the answer rule and construction bands of 3.6 | Proposed here | 2.6, 2.8, 3.6 | Edit those rows; re-run block 9 of the script |

Not relied on: CD-6 (disc cam, C01 only), CD-7 (the 3-4-5 polynomial is accepted from C02 if C02 offers it, used only in C04-F36), CD-11 (recording starter checks: this rewrite records C04's as C04-F0 under the brief).

Faculty items this file depends on (not owner decisions): FC-1 (names: swinging or oscillating follower, pivot, arm, swing, pressure angle), FC-2 (the inversion as the taught method), FC-4 (no limit quoted for a swinging follower in C04), FC-5 (problems against the notes), FC-7 (stations every 30°, the answer rule and the construction marking of 3.6), FC-9 (contact assumed, C04-C7), FC-10 (every `[Memory]` statement and draft sentence, including the application of 1.3), FC-12 (the definition of the pressure angle for a swinging follower and the layout).

## 8. Implementation and readiness

Later approved T2 files only, in this directory: `topic.ts`, `lesson.ts`, `model.ts` (`c04-swinging-roller-cam`, consuming `c02-motion-program` through the edge of 2.4), `Lab.tsx`, original assets, `tests/` with a reference JSON regenerated from `reference/c04_reference.py` and `chapters/CH04-cams/reference/ch04_reference.py`. The construction tools of 3.7 build on the existing `src/shared/construction` relations and on C03's tools if C03 is built first; they are extracted only on actual reuse (master A3). No shared contract changes and no new dependency.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft for scope review. Numbers were computed by two scripts with independent methods (2.9); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | T0 BLOCKED: no notes or textbook were available (1.5). Faculty items of section 7; rights of the application example `[Memory]` |
| Scientific and content tests | BLOCKED | Unit tests of the model, run adapter, view and content run on 24 December 2026 (draft, preview only). No screen or browser test exists; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Draft screens run in Chromium only, on a local preview build (24 December 2026). No other browser, no screen reader check, no usability or faculty review |
| Performance/security/export | BLOCKED | Not executed |
| Candidate approval and release smoke | BLOCKED | Not deployed; the draft manifest is in no build. C02 (its model) and the E1 edge must be approved first, since C04 consumes C02 (master Q3) |

Executed for this file `[Run]`, 22 December 2026, Windows 11, Python 3.11.9: `py -3.11 -B c04_reference.py > c04_reference_output.txt` in `reference/`, exit code 0; a second run gave a byte-identical file (line-feed endings); 306 of 306 cited chapter values print the same digits (c04 L203); every slip of 3.5 listed in the script lies outside its answer rule (c04 L145). The chapter output was read, not re-run. Not run: `npm ci`, `npm test`, any build, any browser test, any GitHub Action.

**Phase B** (`docs/PARALLEL_AUTHORING.md`): the lesson manuscript `draft/content.md` and the data `draft/fixtures.json` (made by `reference/make_fixtures.py`) were drafted on 24 December 2026 on the owner's instruction "resume the task and finish fully", given after being told that Phase B waited on acceptance of the specifications. That instruction is not an item-by-item scope review, a source check or a faculty approval: T0 and every gate above stay BLOCKED.

Executed for revision 0.3 `[Run]`, 24 December 2026, `py -3.11 -B`: the reference run reproduces its committed output apart from the one relabelled line; the manuscript's 80 numeric answers and 29 numeric slips are all found in the reference outputs; of 39 fixtures, 38 have every expected number on their cited lines (C04-F35 is a table of status codes, each checked against the printed lines); `make_fixtures.py` run twice gives identical files. Not run: any application test or build.

**Runtime draft, wave 1** `[Run]`, 24 December 2026: on the owner's instruction of that day, read as scope approval for a draft-labelled, preview-only build, the model `model.ts` (which queries C02's model), a draft manifest `topic.ts`, an empty `Lab.tsx` and `tests/model.test.ts` were written. It approves no content, source or right: the topic stays `draft` and T0 stays BLOCKED.

**Runtime draft, wave 2 stage A** `[Run]`, 24 December 2026: `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their unit tests were written from the manuscript, with every learner number taken from the model and compared with `draft/fixtures.json`. No screen is built (`Lab.tsx` is empty), no browser test was run and no faculty review has taken place: the topic stays `draft`, T0 and every gate above stay BLOCKED.

**Runtime draft, wave 2 stage B** `[Run]`, 24 December 2026: the six screens (`Lab.tsx`, `TrySwing.tsx`, `Rig.tsx`, `Construct.tsx`, `Figures.tsx`) with `tests/rig.test.tsx` and `tests/e2e` were built. The browser tests ran in Chromium on a local preview build that admitted the topic, C01 and C02 in the working copy only; the committed admission list is unchanged. The topic stays `draft`, and T0 and every gate stay BLOCKED.

**Audit repairs** `[Run]`, 28 December 2026: the model gives the two legs of the pressure angle, the angle at the roller and the swing of an arc, and the written problems take their values from them; a return picked in activity 3 that leaves no wait is refused instead of stopping the screen; a turned-back part of the cam is labelled and the roller is not drawn there; practice problems sit beside their worked partners; plain goals and glossary are shown. Rows C04-T17 to C04-T28.

**Runtime draft, wave 3** `[Run]`, 29 December 2026: the parts named in 5.5 as built in revision 0.4 were added to the screens, with tests in `tests/view.test.ts`, `tests/rig.test.tsx` and `tests/e2e`. Unit tests, lint, type check, the generator in both modes, and the topic’s browser tests and the two sweeps in Chromium on a local preview build were run. The topic stays `draft`; nothing is approved.

**Load time** `[Run]`, 29 December 2026 (revision 0.8): nothing that asks the model about a written problem runs when the lesson loads. The worked and practice problems are built when the Solved page is first shown, the questions when the Assessment is, the Concepts and Recap texts when first read and each lesson drawing when first drawn. `solutionOf` keeps its recent answers. A card’s name in the Experiment comes from the order of the cards, checked against the problems by a test. Chromium, a local preview build, the median of three fresh loads, time until the page’s content shows, at normal speed and with the processor slowed 4x. The Experiment: 0.82 s and 4.37 s before, 0.44 s and 0.90 s after. At 4x the Concepts page takes 1.57 s, Solved 1.30 s and Assessment 1.41 s. The written problems, replies, lesson texts, captions and card names were compared as text before and after and are identical; no search was made coarser.

**Audit repairs, wave 3** `[Run]`, 30 December 2026 (revision 0.9): the learner’s own construction is now worked out in the model (`camFromPoints`, with the roller offset `rollerInside` that the model’s cam also uses), because the offset of a pitch curve is this topic’s method; the view only calls it, and a model test holds it within 1.5 mm of the model’s cam from twelve exact points, turning either way. “Values in use” names each law as the form does, not by its key. In a problem’s case the heading stops naming the card once the cam or its turning differs from it. Activity 1 also counts a whole turn made of many small steps, which could add to a hair under 360° and leave its sentence unshown.

**Change log.** Revision 0.3 (24 December 2026): the swing is read from C02's `shape` outputs (C04-Q1); the radius outputs are renamed `pitchCurveRadius` and `leastPitchCurveRadius` and given only where convex (C04-Q2); 5.5 added; Phase B manuscript and data drafted. Revision 0.1-authoring: starter. Revision 0.2 (22 December 2026): rewritten to the topic template from the chapter plan draft 1.0, section 6.4, the C01 and C02 SSOTs revision 0.2 and the C03 SSOT revision 0.2 as the pattern. Replaced: sections 1 to 6 of the starter. Kept: prerequisites C01 and C02, the `2d-only` proposal, the ownership "oscillating arm geometry/envelope" (made explicit in 2.10), the core "roller centre = P + L(cos ψ, sin ψ); inverse rotation and selected normal offset" (2.3, 2.5), the critical boundaries (zero tangent shown impossible in the domain, envelope singularity as `sharp-point` and `turns-back`, wrong normal as a slip), the starter's hand-check as C04-F0, the driving task as LO4, the stable ID patterns. New: four objectives with mapping; the layout, the swing by edge E1, the inversion, tangent, normal, pressure angle in both directions, the pitch radius and the travel rate with derivations; the signed model with its states and exact sentences; three activities; eight solved problems and eight assessment items with their slips; the construction contract; 39 fixtures; 17 findings; `reference/c04_reference.py` and its output. Repairs after an independent audit of the manuscript (24 December 2026, still revision 0.3): the return law of C04-P103 stated (simple harmonic); C04-P104 restated with the layout and the direction of the lean, judged within 0.1 mm, its method worked in C04-P001 step 9; every assessment item restated with its full layout and program; the sign convention stated in the learner text; "square to the line from the cam centre to the roller's centre"; a block of output added at the end of the reference run (c04 L204 to L210, earlier lines unchanged); `draft/fixtures.json` moved to the key names shared by C01 to C05. Runtime draft wave 1 (24 December 2026): the reference refines its grid minimum (C04-T1), 2.9, 5.1 and 5.2 updated, and C04-T1 to C04-T6 recorded. Run record (28 December 2026): the sections say what a recorded run holds (C04-T32); a round-trip test added. No number changed. Revision 0.4 (29 December 2026): built the parts of sections 3 and 4 that revision 0.3 recorded as not built (5.5: C04-T11 circles, own cam and redo, T13 ring, T15 marks, T17, T18, T20 to T23). No model, fixture or manuscript value changed. Revision 0.5 (29 December 2026): the two arm drawings of Concepts have more room below, so that “pivot” no longer sits on the scale bar at 320 px in Firefox. No model, fixture or manuscript value changed. Revision 0.6 (29 December 2026): a press on the cam drawing of the Experiment no longer starts a text selection, which in WebKit could stop a later drag; a browser test drags the cam four times in a row. No model, fixture or manuscript value changed. Revision 0.7 (29 December 2026): a drag on the cam drawing is measured from inside its border (the drawing's own screen matrix), so the cam turns by the angle the pointer sweeps about O; a browser test checks that angle from whole-pixel positions. No model, fixture or manuscript value changed.
