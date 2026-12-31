# C05 — Cam design constraints

Revision 0.9 | 30 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: topic specification complete for scope review; not reviewed, not approved; this file by itself authorises no code, and the preview-only draft model of section 8 was written on the owner's instruction of 24 December 2026)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) | Chapter: no chapter SSOT exists for the Cams family; the companion is `chapters/CH04-cams/MASTER_PLAN.md` draft 1.0 (22 December 2026, non-normative) | Upstream: `topics/C02-follower-motion-laws/SSOT.md`, `topics/C03-translating-cam-profiles/SSOT.md`, `topics/C04-oscillating-roller-cam/SSOT.md`, each revision 0.2 (draft); pattern C04 | Baseline: branch `claude/content-c05` cut from `claude/content-c04` at `c9ee764` | Reviewer: pending

Sole topic SSOT for C05. It replaces the starter (revision 0.1-authoring, which cited master v0.9). The title and scope are those of the starter and of `TOPICS.md` (C05 Cam design constraints, E/R3: "Curvature/undercut, pressure angle, jerk and smoother motion laws"; driving task "Modify design to reduce peak pressure angle"). Master rules are referred to by ID (P, A, L, U, S, E, D, Q) and are not copied. Chapter-plan rules (CN, CC, CF, CP, CG, CM, CV), owner decisions (CD) and faculty items (FC) are those of `chapters/CH04-cams/MASTER_PLAN.md`; they are proposals until a chapter SSOT is written (plan step CB-2), and the ones this file relies on are listed in section 7. C02's, C03's and C04's rules and IDs are those of their SSOTs, revision 0.2.

Evidence tags, as in the chapter plan: `[Derived]` computed by a reference script that shares no code with the application; `[Memory]` recalled from standard Theory of Machines teaching with no book open, a **proposal that needs faculty review** (FC-10); `[New]` proposed here, in no source. Every number in this file is `[Derived]` unless tagged, and each one cites its line in one of two outputs:

- **ch04 Lnn**: line nn of `chapters/CH04-cams/reference/ch04_reference_output.txt` (the chapter run).
- **c05 Lnn**: line nn of `topics/C05-cam-design-constraints/reference/c05_reference_output.txt` (this topic's run, `c05_reference.py`, added because the chapter output prints four to six figures and holds only five of this topic's nine cases; it also confirms that 257 of the 258 chapter values it checks print the same digits and names the one that does not, c05 L234, L235).

No lecture notes or textbook were available; source intake (T0) is **BLOCKED** (1.5). Sentences in quotation marks in sections 2.8, 3 and 4 are draft `[New]` learner wording; faculty may change every one.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | C05 Cam design constraints; family Cams (proposed Chapter 4, CD-1); fifth and last topic of the family; catalogue tag E (enrichment), whose place in the syllabus is faculty item FC-8 |
| Prerequisites | C02 Follower motion laws, C03 Translating cam profiles and C04 Oscillating roller cam (the starter's proposal, kept; plan CM1). No other edge is proposed |
| Model-owner dependencies | **C02** (computed): the program, s″ at a cam angle, the stroke peaks of v, a and j and the classes of the joins (C02 SSOT 2.7). **C03** (computed): the translating pressure angle and its peaks, the profile verdict and its intervals, the least travel rate, the flat face's touching point, face width, profile radius and `flatFaceBaseLimit` (C03 SSOT 2.10 items 1 to 4), and, under the proposal of 2.5, the pitch curve's radius of curvature. **C04** (computed): the swinging pressure angle and its peaks, the pitch curve's radius of curvature, the verdict (C04 SSOT 2.10 items 1 to 4). C05 re-derives none of these (master P2). The edges are candidates, not frozen |
| Required prior skills | Reading a pressure-angle plot; C03's pressure angle tan φ = (s′ − e)/(d + s); C04's swinging pressure angle; C02's laws and their peak values; the radius of a circle fitted to a curve |
| Duration | 45 minutes of study `[New]`: a planning estimate that has not been measured, not the approved duration of the title bar (master U2); for the owner to confirm or replace (C05-T12) |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`), provisional; FC-8 |
| Difficulty | Advanced |
| Stable IDs | Concepts blocks C05-C1 to C05-C7; activities C05-A001 to C05-A003; solved problems C05-P001 to C05-P010; assessment items C05-P101 to C05-P108; fixtures C05-F0 to C05-F39; findings C05-R1 to C05-R13. The chapter plan's case names are kept as aliases (3.4) |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment items | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Read the largest pressure angle of each stroke against a stated limit, and bring an over-limit stroke under it by a larger base circle, an offset, a longer stroke, another roller or another law, saying what each change costs | C05-C1, C05-C2 | C05-A001 | C05-P001, C05-P007 (worked); C05-P008, C05-P003 (practice) | C05-P101, C05-P102 | C05-F1 to C05-F9, C05-F18, C05-F22, C05-F23, C05-F25, C05-F26 |
| LO2 | Test a cam for undercutting: compare the pitch curve's smallest convex radius with the roller radius (the cam's radius there is their difference), name the pointed and undercut cases, use the nose formula ρ = r²/(r − s″), and for a flat face check that Rb + s + s″ stays positive | C05-C3, C05-C4 | C05-A002 | C05-P002 (worked); C05-P003 (practice) | C05-P103, C05-P104 | C05-F0, C05-F3, C05-F10 to C05-F15, C05-F27, C05-F28, C05-F35 to C05-F37 |
| LO3 | Find the least base circle that meets a pressure-angle limit and the least that avoids undercutting, say which rule governs, and give the answer as a whole millimetre | C05-C5 | C05-A002 (More) | C05-P005 (worked); C05-P006, C05-P003 (practice) | C05-P105, C05-P106 | C05-F5, C05-F19 to C05-F21, C05-F24, C05-F29, C05-F30, C05-F34 |
| LO4 | Compare laws by peak velocity, acceleration and jerk, choose one with no step in acceleration, and state its price in pressure angle and pitch radius | C05-C6 | C05-A003 | C05-P009 (worked); C05-P004 (practice) | C05-P107, C05-P108 | C05-F8, C05-F16, C05-F17, C05-F31, C05-F32 |

Each objective has learning content, an Experiment activity, a worked and a practice case and two unseen assessment items (master L1, L2). LO1 is the starter's driving task. LO3 is the plan's LO2 "find the smallest base circle" made into its own objective, because it is the one quantity C05 itself computes (2.4). No learner-built construction is required (3.7).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | A cam that must make the same lift in less time: a quicker return pushes harder sideways on the follower and bends the cam round more tightly at its tip `[Memory]` (faculty item FC-10) |
| Driving question | "The return must now be done in 60° instead of 90°. The drawing can still be made. Will the cam still work?" (plan 6.5 heading 2) |
| Answer the topic reaches | "It can be made and followed, but the push on the return now leans 31.5°, over the 30° guide figure. A base circle of 32.9 mm, a follower line 1.7 mm to the left or a return over 63.6° brings it to 30°; each costs something. Shorten the return to 30° and the cam cannot be made at all." (c05 L25, L37, L38, L45, L70) |
| Transfer goal | Judging any cam by three numbers: the largest pressure angle, the smallest radius left for the cam, and the steps in acceleration |
| Weak-learner scaffolds | One cam (the design brief, CD-5) through the Experiment and the first worked cases; one change at a time (activity 1); a limit line labelled as a guide figure (CD-10); every number taken from the model (CC6); hints in Solved problems; free retry in Assessment |

Likely misconceptions (draft, `[Memory]`; plan 6.5 heading 4, with (f) and (g) added `[New]`):

| ID | Misconception | Where it is corrected |
|---|---|---|
| (a) | Any displacement diagram can be made into a cam | C05-C3, C05-A002, C05-P002, C05-P005 |
| (b) | A bigger roller is always safer (with the base circle kept, it lowers the pressure angle and raises the pitch curve's radius, but leaves less radius for the cam: 14.00 mm with 10 mm, 7.65 mm with 30 mm) | C05-C4, C05-P008, C05-P103 |
| (c) | A smoother law is better in every way (cycloidal removes the step in acceleration and raises the peak from 9.87 to 12.6 m/s² and the pressure angle from 17.0° to 21.2°) | C05-C6, C05-A003, C05-P009 |
| (d) | An offset lowers the pressure angle (it lowers one stroke and raises the other) | C05-C2, C05-P001, C05-P102 |
| (e) | A flat face has no limit because its pressure angle is zero (its cam can still turn back on itself: base 30 mm fails on the brief cam) | C05-C4, C05-P002, C05-P104 |
| (f) | A larger base circle always lowers the pressure angle (true for a sliding follower; with a swinging follower whose pivot and arm stay put it can raise it) `[New]` | C05-C2, C05-P007 |
| (g) | The tightest bend of the pitch curve is always at the tip of the cam (true where s″ steps there; with a cycloidal return it is elsewhere) `[New]` | C05-C4, C05-P006 |

### 1.4 Scope and exclusions

In scope: the pressure angle over the cycle against a stated limit, for both kinds of follower; the effect of base circle, offset, stroke angle, roller and law; the radius of curvature of the pitch curve and of the cam, and its sign; undercutting and the pointed cam as named states; the flat face's condition Rb + s + s″ > 0 as consumed from C03; the least base circle for a pressure-angle limit and for no undercutting, by the search of 2.4; comparing laws by their peaks and steps (consumed from C02).

Excluded, and why:

| Excluded | Why | Where it is taught |
|---|---|---|
| The pitch curve, profile, pressure angle and verdict themselves | One owner per equation set (CM1) | C03, C04 |
| The laws, their derivatives and peaks | One owner | C02 |
| A search for a swinging follower's base circle | Its largest pressure angle is not monotone in the base circle (2.4, finding C05-R6); offered candidates are checked instead | C05-P007 (candidates) |
| Uniform velocity with a roller or flat face | Unsupported by C03 and C04 (corners in the pitch curve); C05 does not show their numbers (finding C05-R13) | Not planned |
| Optimisation over several changes at once | One change at a time (activity 1); a search over two variables would need a different method and its own checks | Not planned |
| Forces, springs, contact stress, the follower leaving the cam | Geometry and kinematics only; contact is assumed (CC8) | Not in the Cams family |

### 1.5 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | BLOCKED | No source opened. Every problem and item in this file uses new numbers; each answer is `[Derived]` and classified **replaced** |

T0 stays BLOCKED until faculty supply the notes (plan FC-5). No external reference was opened. Nothing restricted is in this repository (AGENTS.md rule 5).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | `c05-cam-design`, version 0.1.0-draft, owner C05. Kind `design-evaluation` (master S2): one run per case; each run calls C03's or C04's `solve` (and through them C02's) for the case and for each grid point of a sweep or search. Convention ID `C-xy-ccw-v1` |
| What it computes itself | The limit check, the sweeps, the searches of 2.4 and their states, the combined rule, the cost statements. Everything else is consumed (1.1) |
| Assumptions | Those of C03 and C04 (rigid, ideal parts; contact assumed, CC8); a limit given as an input; one change at a time |
| Inputs | 2.6 |
| Equations | Teaching relations 2.2 and 2.3 (curvature, nose formula, flat face); search 2.4 |
| Method | Bounded: a fixed grid over the stated range, a monotonicity check, then bisection on the consumed closed-form quantity (2.4, 2.9) |
| Boundary | 2.8 |
| Verification | Two reference runs: the chapter run (ch04) and this topic's run (c05: closed forms A against position-only geometry B1, regula falsi on B1 values, hand formulas C and a drop test B2). Fixtures in 5.1 |

### 2.2 Frame, signs and the curvature of a pitch curve

- **Frame.** C03's and C04's (C03 SSOT 2.2, C04 SSOT 2.2): O at the origin, cam counter-clockwise, offset e > 0 to the right, pressure angle signed as each owner signs it; learners see the size and the side in words.
- **Curvature.** For a curve with points (x(θ), y(θ)), κ = (x′y″ − y′x″)/(x′² + y′²)^(3/2) is counter-clockwise positive (the starter's formula `[Memory]`). The pitch curve is traced **clockwise** as θ grows (C03 SSOT 2.2), so this formula is negative where the pitch curve bulges away from the cam centre. C05 and every learner screen use the opposite sign: **convex positive** (finding C05-R12). The radius of curvature is ρ = 1/κ, named only where κ > 0 ("the pitch curve's convex radius").
- **Translating follower.** With r = d + s and C03's V = (r, s′ − e) and dφ/dθ:

  κ = (1 − dφ/dθ)/|V| = [r(r − s″) + (s′ − e)(2s′ − e)] / [r² + (s′ − e)²]^(3/2). (1)

  The right-hand form is the plan's (plan 6.5 heading 5); the two agree to 5.7e-16 relative (c05 L207). On a dwell κ = 1/r: 25 m⁻¹ on the brief cam's low dwell (r = 40 mm) and 16.7 m⁻¹ on its top dwell (c05 L211). κ jumps where s″ jumps: from 16.7 to 41.7 m⁻¹ at the start of the brief cam's return (c05 L212).
- **The nose formula.** In line, at a point where s′ = 0 and s = h (the tip of the cam), (1) becomes ρ = r²/(r − s″) with r = Rp + h `[Memory]`. On the brief cam, s″ = −90 mm at the start of the return, so ρ = 3600/150 = 24.00 mm (c05 L74; ch04 L313).
- **The cam's own radius.** A roller of radius Rr centred on the pitch curve gives a cam whose radius there is ρ − Rr where the pitch curve is convex (C03 SSOT (6), C04 SSOT (7)); its curvature is κ/(1 − Rrκ). The starter's check is this rule on a circle (C05-F0): the 40 mm pitch circle has κ = 25 m⁻¹; with a 5 mm roller the cam is the 35 mm circle, κ = 28.571429 m⁻¹ (c05 L4 to L7; ch04 L8, L9).
- **Travel rate.** σ = (1 − dφ/dθ)(ρ − Rr) (C03 SSOT (6)); the identity holds to 3.2e-14 (c05 L208). Where the pitch curve is concave (κ < 0) a roller inside it never turns back: the brief cam's least curvature is −31.25 m⁻¹ at 240°, and the cam follows (c05 L28, L29).

### 2.3 What each change does, and the named states

Teaching relations C05 states and the model's consumed values confirm:

- **Base circle (sliding follower).** Every |φ| = atan(|s′ − e|/(d + s)) falls as Rp grows, so the largest pressure angle falls steadily with the base circle (no step against that direction in 196 grid points, in line and with 5 mm offset; c05 L137, L138). The cam grows by the same amount.
- **Base circle (swinging follower).** The pivot distance and arm fixed, the base circle also moves the arm's starting direction; the largest pressure angle has a least value, here at the right-triangle layout, and rises on either side (c05 L134, L143; misconception f).
- **Offset.** On a counter-clockwise cam, moving the line to the left (e < 0) lowers the return and raises the rise (C03 SSOT 2.4; c05 L38 to L44).
- **Stroke angle.** A longer stroke lowers s′ on it; the bottom dwell takes up the difference (c05 L45).
- **Roller.** With the base circle kept, a larger roller enlarges the prime circle: the pressure angle falls, the pitch curve's smallest radius rises, the cam's radius left falls (c05 L54 to L60). With the prime circle kept, the pitch curve and the pressure angle do not change at all; only the cam's radius left falls (c05 L209, L210).
- **Law.** A law without a step in acceleration has a larger s′ peak, so a larger pressure angle on the same stroke (c05 L47 to L50; C02 SSOT 2.3).

Named states consumed from C03 and C04, with C05's learner names:

| Owner's verdict | Condition | C05's name on screen |
|---|---|---|
| `follows` | σ > 0 everywhere | "not undercut" |
| `sharp-point` | least σ zero at an isolated angle: smallest convex ρ equals Rr | "pointed": the cam comes to a point |
| `turns-back` | σ < 0 on an interval: smallest convex ρ less than Rr | "undercut": the cam the roller needs turns back on itself and cannot be cut; on the cam as cut, the loop removed at its corner, the roller sits below the intended motion near the tip, by up to 0.025 mm at 181.6° on the 30° return (c05 L117) |
| Flat face `turns-back` | Rb + s + s″ < 0 on an interval | "a flat face cannot follow this cam" (C03 SSOT 2.8) |

Undercutting is shown as a state, not as a failure of the model (CM4).

### 2.4 The searches C05 owns

C05 finds, for a sliding follower, the least value of one design variable that meets a rule, by a stated grid and refinement:

| Search | Rule F(x) ≥ 0 | Variable and default grid | Consumed quantity |
|---|---|---|---|
| Least base radius for a pressure-angle limit | limit − largest |φ| over both strokes | Rb, 5 to 200 mm, 1 mm | C03 `pressurePeaks` |
| Least base radius for no undercutting | least σ | Rb, 5 to 200 mm, 1 mm | C03 least `travelRate` |
| Least roller radius for a pressure-angle limit (base kept) | limit − largest |φ| | Rr, 1 to 100 mm, 1 mm | C03 `pressurePeaks` |
| Offset for a pressure-angle limit | limit − largest |φ| on the over-limit stroke | e, from 0 toward the side that lowers it, 0.5 mm | C03 `pressurePeaks` |
| Stroke angle for a pressure-angle limit | limit − largest |φ| on that stroke | β, from the given angle to the bottom dwell's end, 1° | C03 `pressurePeaks` |
| Least base radius for a flat face | none: C03's `flatFaceBaseLimit` = max(0, −min(s + s″)) is used directly | — | C03 `flatFace` |

**Policy.** Evaluate F at every grid point. If F ≥ 0 at all of them the state is `already-meets` (the answer is the range's lower end). If at none, `not-in-range`. If F changes sign exactly once and the range's upper end meets the rule, refine between the last failing and the first passing grid point by bisection (at most 200 halvings, stopping at double precision): state `found`. Any other pattern is `non-monotone`: no single answer is given, and the grid points where F changes sign are listed. The **combined rule** is the larger of the two least base radii. The **least whole millimetre** is the next whole millimetre at or above the found value. All bounded; computed once per run (CM2 as revised, finding C05-R6).

In the reference run the base-radius and roller searches used this grid; every one showed one crossing, and the base-radius, travel-rate, roller and return-angle sweeps showed no step against the expected direction (c05 L136 to L142). The offset and stroke-angle values were found by bisection on a bracket, checked by B1; the stroke angle's grid is checked (c05 L142), the offset's is not yet (a T2 test). The swinging follower's base circle is the case where the grid shows a turn (c05 L143), and its search is refused with `search-needs-translating` (2.8).

**Results that may be fixtures.** A search value is a fixture when its run reports `found` with one crossing and two independent methods agree (A: grid and bisection on the closed-form peaks; B1: regula falsi on position-only peaks). Agreement found: 1.4e-12 relative for the pressure-angle limit, 3.2e-8 for no undercutting, 1.3e-13 for the offset, 3.9e-13 for the stroke angle (c05 L220, L221, L224, L229); the nose quadratic of 2.5 gives the same no-undercut base to 1.9e-14 where it applies (c05 L222). A least whole millimetre is a fixture exactly. Not fixtures: grid-only values, the location of a tie on a dwell, a `non-monotone` result.

### 2.5 Curvature ownership (settled in the family drafts at revision 0.3)

Plan CM1 gives C05 "curvature of a pitch curve". The geometry of each pitch curve stays with its owner, and each owner exports the radius of curvature where the curve is convex: C03 as `pitchCurveRadius` and, per turn, `leastPitchCurveRadius` (C03 SSOT 2.7, its revision 0.3), C04 under the same two names (C04 SSOT 2.7). This is the option K1 of this file's revision 0.2 (finding C05-R2). C05 consumes them and never derives them; it still owns curvature **as a taught quantity and a design rule** (2.2, 2.3). Formula (1) of 2.2 is what the lab explains, and c05 L207 shows it agrees with the owners' form. A chapter SSOT may still choose otherwise (section 7); the two other options (each owner exporting derivatives, or C05 re-deriving C03's curve) were rejected because the first moves a geometric formula away from its curve and the second gives one curve two owners (master P2).

### 2.6 Inputs, controls and valid domain

Snapshot parameters `parametersSI` of `c05-cam-design` (master S2):

| Key | Meaning (learner words) | Unit (display) | Model domain | Learner control | Default (preset) |
|---|---|---|---|---|---|
| `camModel` | Which kind of follower | none | `c03-translating-cam`, `c04-swinging-roller-cam` | fixed by the case | `c03-translating-cam` |
| `cam` | "The cam to be judged" | the owner's `parametersSI` | validated by its owner (C03 SSOT 2.6, C04 SSOT 2.6) | the owner's fields, in More | The design brief: base 30, roller 10, in line, lift 20 mm; rise 120° SHM, dwell 60°, return 60° SHM, dwell 120° |
| `limit` | "Largest pressure angle allowed" | rad (°) | 10° to 60° | whole degrees, 20 to 45 | 30° for a sliding follower, labelled as a guide figure (FC-4, CD-10); no default for a swinging follower (each case states it) |
| `change` | "What to change" | none | `base-radius`, `roller-radius`, `offset`, `stroke-angle`, `law` | one choice at a time (activity 1) | `base-radius` |
| `searchFrom`, `searchTo` | Search range | the change's SI unit | `searchFrom` < `searchTo`, inside the owner's domain | not entered on entry; More | 5 to 200 mm (base); 1 to 100 mm (roller); 0 to 15 mm (offset); the given angle to the end of the bottom dwell (stroke) |

`stroke-angle` acts on the stroke whose largest pressure angle is larger; the bottom dwell takes up the difference. `law` compares the C02 laws the owner supports (no uniform velocity with a roller or flat face, C03 SSOT 2.6). Rules: unknown or missing keys (`unknown-key`, `missing-key`); `unknown-cam-model`; non-finite numbers (`not-a-number`); `limit-range`; `unknown-change`; a swinging follower with any change other than `law` is refused (`search-needs-translating`, 2.4); `range-order`. The cam itself is validated by its owner and any owner's code is shown with the owner's sentence. These rules for C05's own keys are restated in `validate()` of the reference script and judged on 11 cases; five valid searches show the four search states (c05 L188 to L204).

### 2.7 Outputs

Run outputs, SI:

| Output | Definition | Display (CC6) |
|---|---|---|
| `limitCheck` | Per stroke: the owner's largest |φ|, its cam angle, `meets` or `over`, and the margin | degrees, one decimal |
| `curvature` | The smallest convex pitch radius and its angle (the owner's `leastPitchCurveRadius`), the cam's radius ρ − Rr there, the owner's verdict with C05's name (2.3); flat face: C03's `flatFaceBaseLimit` and face width | mm, two decimals |
| `sweep` | For the chosen change, the rows of a fixed table (for example base 20, 30, 40, 50, 60 mm): each row's largest |φ| per stroke, smallest convex ρ, cam radius, verdict | as above |
| `search` | State (`found`, `already-meets`, `not-in-range`, `non-monotone`), value, least whole unit, grid size and crossings; for the base circle both rules and the combined value | mm two decimals and whole mm; degrees one decimal |
| `costs` | For the change found: the other stroke's largest |φ|, the change in cam size, the dwell lost, the cam radius left, C02's peaks for a law | sentences of 3.3 |
| `laws` | For `law`: C02's v_max, a_max, finite j_max and the step in a at each join, and the owner's largest |φ| and smallest ρ per law | 3 s.f.; degrees one decimal |

Query outputs at θ are the owners' (C03, C04); C05 adds `overLimit` (true where |φ| > limit) for drawing.

### 2.8 Invalid, boundary and event states

| State | Status (master S2) | Trigger | Learner sentence (draft) | Recovery |
|---|---|---|---|---|
| Meets the limit | `valid` | Both strokes ≤ limit | "Both strokes stay under {limit}°: the largest is {φ}° on the {stroke}." | — |
| Over the limit | `valid` | A stroke > limit | "The {stroke} reaches {φ}°, over the {limit}° line. Choose one change to bring it under." | activity 1 |
| Undercut | `valid`, owner verdict `turns-back` | Smallest convex pitch radius < roller | "This cam is undercut. Near {θ}° the pitch curve bends round more tightly ({ρ} mm) than the roller ({Rr} mm), so the cam the roller needs turns back on itself and cannot be cut." | larger base circle, smaller roller, longer stroke |
| Pointed | `valid`, owner verdict `sharp-point` | Equal | "The cam comes to a point at {θ}°: the roller can still follow it, but only just." | — |
| Flat face cannot follow | `valid`, C03 verdict | Rb + s + s″ < 0 | C03's sentence (C03 SSOT 2.8) | base larger than {limit} mm |
| Search found | `valid` | 2.4 | "The least {variable} that meets the rule is {x} {unit}; in whole millimetres, {n} mm." | — |
| Already meets | `valid` | F ≥ 0 at the range's start | "The cam already meets the rule at {from} {unit}." | — |
| Not in range | `valid` | F < 0 at every grid point | "No {variable} up to {to} {unit} meets the rule. Try another change." | another change |
| Non-monotone | `valid` | More than one crossing | "Here the angle rises and falls as {variable} changes, so there is no single least value. The rule is met between {a} and {b} {unit}." | — |
| Swinging follower search | `invalid-input`, `search-needs-translating` | `camModel` C04 with a change other than `law` | "For a swinging follower, try the offered changes one by one; this lab does not search them." | Reset |
| Limit out of range | `invalid-input`, `limit-range` | outside 10° to 60° (learner field 20° to 45°) | "The limit must be a whole number of degrees from 20 to 45." | Edit; Reset |
| Range out of order | `invalid-input`, `range-order` | from ≥ to | "The search must start below where it ends." | Edit |
| Unknown change, cam model, key; not a number | `invalid-input`, `unknown-change`, `unknown-cam-model`, `unknown-key`, `missing-key`, `not-a-number` | case links, imports | "This case cannot be opened. The preset is shown instead." | automatic |
| Owner's state | owner's code | any C02, C03 or C04 rule | the owner's sentence | as the owner |

### 2.9 Method, sampling and tolerance

- **Method.** One owner run per case and per grid point; no derivative of an owner's output is taken; the search policy of 2.4; costs are the owners' outputs for the found design. Bounded and computed once per run; nothing depends on frame rate.
- **Sampling for drawing.** The owners' samples (every whole degree and the joins); the pressure-angle plot is C03's or C04's query at those angles; the limit line is drawn at the limit (CD-10). Display only.
- **Tolerance** (master S4 form, for T2 tests against the fixtures): consumed quantities as their owners state (C03 SSOT 2.9, C04 SSOT 2.9); a `found` search value rtol 1e-7 (the B1 no-undercut search agrees to 3.2e-8, c05 L221); a whole-unit answer exactly; a state exactly. Values printed in 5.1 are rounded for reading; T2 tests take the full-precision values of c05 output.
- **Two-method agreement recorded** `[Run]`, 22 December 2026, `py -3.11 -B` (c05 L214 to L231): pressure angle (closed form against the numeric tangent of position-only pitch points) 5.0e-13 rad; largest pressure angle on a stroke 9.6e-14 rad, its cam angle 2.8e-7 rad; pitch curvature (closed form against circles through three points) 3.5e-9 relative to 1/Rp; smallest convex pitch radius 3.9e-8; least base radius for a pressure-angle limit 1.4e-12, for no undercutting 3.2e-8, against the nose quadratic 1.9e-14; offset 1.3e-13; stroke angle 3.9e-13; nose radius against the general curvature 8.1e-16; flat-face limit against second differences of a second law form on a 0.1° table 3.9e-6 (the table's step); law peak velocity against a grid of differences 5.0e-5 (the grid misses the corner of uniform acceleration at mid-stroke by half a step); swinging pressure angle 8.7e-13 rad and curvature 4.3e-9; the program recovered by dropping a roller onto the finished cam at the least no-undercut base 1.6e-7 relative (polygon sag at a sharp point); the starter's circle 1.1e-14.

### 2.10 What C05 owns, and what it takes

C05 owns, and is the only place that defines:

1. **The design limit check** for both kinds of follower, and the limit line (CD-10).
2. **The sweeps and searches** of 2.4: least base radius for a limit and for no undercutting, least roller, offset and stroke angle for a limit, the combined rule, the search states and the whole-millimetre answer.
3. **The cost statements** for each change.
4. **Curvature as a taught quantity and design rule**: the sign convention of 2.2, the nose formula, the cam's radius ρ − Rr, the learner names "undercut", "pointed", "not undercut".
5. **The comparison of laws** for design (which consumes C02's peaks and C03's or C04's pressure angle and radius).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`. Snapshot: topicId `C05`, modelId `c05-cam-design`, modelVersion `0.1.0`, schemaVersion 1, conventionId `C-xy-ccw-v1`, solverConfig `{ method: "grid and bisection", modelC02: "0.1.0", modelC03: "0.1.0", modelC04: "0.1.0" }` (the grid steps of 2.4 are fixed, not configurable).

Candidate edges (plan CM1; each needs approval at the start of C05's cycle, master Q3): C05 → C02 (`strokePeaks`, `joins`, s″), C05 → C03 (`pressurePeaks`, `profileVerdict`, `turnBackIntervals`, least `travelRate`, `flatFace`, `leastPitchCurveRadius`, `pitchCurveRadius`), C05 → C04 (`pressurePeaks`, `leastPitchCurveRadius`, `pitchCurveRadius`, `profileVerdict`, least `travelRate`). No topic consumes C05 in the family.

C05 does **not** own: the laws, their peaks or joins (C02); the pitch curves, profiles, pressure angles, travel rates, verdicts or flat-face quantities (C03, C04).

## 3. Teaching content and experiment design

Lesson blocks of `draft/content.md` carry the stable IDs of this file, plus C05-OV (Overview), C05-SC (scope and symbols), C05-EX (Experiment stage) and C05-RC (Recap).

Six sections (master L1, U1): Overview, Concepts, Experiment, Solved problems, Assessment, Recap. Chapter rules X1 to X10 and V1 to V8 of the Chapter 1 SSOT are applied as proposed by plan CN1 (CD-2). No Plant visit (CD-8).

### 3.1 Overview (route `intro`)

- Application and question (1.3), with one original figure: the brief cam beside its pressure-angle plot over one turn, the 30° line drawn and labelled "guide figure", the return's peak marked. Caption: "The quicker return pushes the follower sideways harder. Is 31.5° too much?"
- Prerequisite refresher: "In the last three topics you drew cams and found their pressure angle. Here you judge a cam, and change it until it works."
- Objectives: the four of 1.2 in learner words. Effort: not stated (1.1).
- One primary action, "Start the experiment"; secondary link to Concepts (master U8).

### 3.2 Concepts (route `concepts`)

| ID | Title | What it says (draft `[New]` wording; teaching content `[Memory]`) | Figure | Check | Misconception |
|---|---|---|---|---|---|
| C05-C1 | A limit on the push | "The cam pushes the follower along the common normal. The more that push leans from the follower's path, the more it presses the follower sideways in its guide. Designers keep the largest lean under a limit; this lab uses 30° for a sliding follower as a guide figure." (FC-4) On the brief cam: 17.0° on the rise, 31.5° on the return (c05 L24, L25) | Pressure-angle plot with the line | "Which stroke is over the line?" (the return) | — |
| C05-C2 | Five changes and their costs | "A larger base circle, a follower line moved to one side, a longer stroke, a larger roller or another law each change the largest angle. Each costs something: a larger cam, a worse other stroke, less dwell, less cam left under the roller, or a larger peak acceleration." On the brief cam: base 32.9 mm, or 1.70 mm to the left (rise 18.9°), or a return over 63.6° (bottom dwell 116.4°), or a roller of 12.9 mm (c05 L37, L38, L45, L61). A swinging follower with its pivot kept can get worse with a larger base circle (c05 L134) | Four small plots, one per change | "Moving the line to the left lowers the return. What does it do to the rise?" (raises it) | (d), (f) |
| C05-C3 | How tightly the pitch curve bends | "At every point a curve has a circle that fits it best; its radius is the radius of curvature. Where the pitch curve bulges outward we call it convex." Formula (1) in More; the nose formula ρ = r²/(r − s″) at the tip; on the brief cam 24.00 mm at the start of the return (c05 L27, L74) | The fitted circle at the tip | "On the brief cam, is the tightest bend on a dwell?" (no: on a dwell the radius is the distance from the centre, 40 or 60 mm; 24.00 mm at the start of the return) | (a) |
| C05-C4 | When a roller cannot follow | "The cam is the pitch curve moved in by the roller radius. Where the pitch curve's convex radius is less than the roller's, the cam would have to turn back on itself: it is undercut and cannot be cut. Where they are equal it comes to a point. A larger roller on the same base circle raises the pitch curve's radius but leaves less for the cam. A flat face needs Rb + s + s″ to stay positive." Brief cam: 24.00 − 10 = 14.00 mm left; a 30° return leaves −1.43 mm, undercut; flat face base must exceed 70 mm (c05 L27, L70, L84) | The undercut loop drawn dotted | "With a 30 mm roller, what is left for the cam?" (7.65 mm) | (a), (b), (e), (g) |
| C05-C5 | The least base circle | "Each rule needs a base circle of at least some size. Find each, and take the larger." 30° return: 35.21 mm for no undercutting, 84.40 mm for 30°: the pressure angle governs (c05 L109, L110). More: how the lab searches (2.4) | Two bars on one base-circle scale | "Which rule needs the larger cam here?" | (a) |
| C05-C6 | What a smoother law costs | "Simple harmonic motion has a step in acceleration where it meets a dwell, so its jerk is not finite there. Cycloidal and the 3-4-5 polynomial have no step, but their peak velocity and acceleration are higher, so the push leans more." Chapter rise: SHM 9.87 m/s², 17.0°; cycloidal 12.6 m/s², 21.2°; 3-4-5 11.5 m/s², 20.0° (c05 L90 to L93) | Acceleration plots of three laws | "Which law has no step and the smaller peak acceleration?" (3-4-5) | (c) |
| C05-C7 | What this lab leaves out | "Everything here is the shape and motion of perfect parts that always touch. Nothing here shows forces, springs, wear or how the cam is cut." (CC8) | none | none | — |

### 3.3 Experiment (route `experiment`)

One screen (V1), stage first: the cam drawing (from C03, CF1, CF2) on the left, the pressure-angle plot over one turn on the right, with the limit line labelled "guide figure 30°" (CD-10) and one dot tying the plot to the cam (CF3). The displacement diagram is in More (working decision, section 7). Entry state: activity 1, paused, θ = 0, the design brief (X8). Controls: Play/Pause, Reset this, the activity's one action, More, Next (V2). Policy `2d-only` (4).

| # | ID | Activity | Instruction | Handle and action | Observation after the action (template; value at the target state) | More |
|---|---|---|---|---|---|---|
| 1 | C05-A001 | Bring the angle under the line | "The return is over the 30° line. Choose one change and bring it under." | One slider at a time (base circle 20 to 60 mm, follower line 15 mm left to 15 mm right, return angle 30° to 120°, roller 5 to 30 mm); action "Find the least" runs the search of 2.4 | Base: "A base circle of {Rb} mm brings the return to {φ}°; the cam is {Rb − 30} mm larger in radius." (32.9 mm, c05 L37). Line: "{e} mm to the left brings the return to {φ}°, and the rise goes up to {φr}°." (1.70 mm, 18.9°, c05 L38). Return: "A return over {β}° gives {φ}°, leaving {dwell}° of dwell." (63.6°, 116.4°, c05 L45). Roller: "A roller of {Rr} mm brings the return to {φ}°, and leaves {ρ − Rr} mm for the cam." (12.9 mm, 12.97 mm, c05 L61) | The sweep tables (c05 L32 to L44, L54 to L60); the laws on the return (c05 L47 to L50; uniform velocity not offered, C05-R13) |
| 2 | C05-A002 | Find the cam that cannot be made | "Shorten the return and watch the tip of the cam." | Return-angle slider, 90° to 30°, starting at 60°; tip choice roller or flat face | Roller: "At a return of {β}° the cam's tip becomes a point; any shorter and the cam is undercut." (32.9°, c05 L71). Flat face: "With a flat face this {β}° return already fails; the base circle must be larger than {limit} mm." (60°, 70 mm, c05 L84) | The nose formula and its table (c05 L73 to L76); "Find the least base circle" for both rules on the 30° return (c05 L108 to L110) |
| 3 | C05-A003 | What a smoother law costs | "Swap the law and compare the peaks." | Law choice: simple harmonic, uniform acceleration, cycloidal, 3-4-5 polynomial | "{Law} {removes or keeps} the step in acceleration, with a peak of {a} m/s² against {a0} m/s², and the pressure angle on the rise becomes {φ}° against {φ0}°." (cycloidal 12.6 against 9.87 m/s², 21.2° against 17.0°, c05 L90, L92) | The table of laws (c05 L90 to L93); jerk plots (C02); the smallest pitch radius per law |

Task contract:

| ID | Objective | Starting state | Exact action that counts | Done (no score, X6, X7) | Feedback | Transfer |
|---|---|---|---|---|---|---|
| C05-A001 | LO1 | Brief cam, limit 30°, paused | Any one change that brings both strokes to 30° or under, or "Find the least" | Marked explored when the plot is under the line | Observation sentence | C05-P101, C05-P102 |
| C05-A002 | LO2, LO3 | Brief cam, roller tip | Return slider moved past the pointed value, and the tip switched to a flat face once | Marked explored after both | Observation sentences | C05-P103 to C05-P106 |
| C05-A003 | LO4 | Chapter rise, SHM | Three laws chosen | Marked explored after the third | Observation sentence | C05-P107, C05-P108 |

### 3.4 Solved problems (route `solve`)

Each opens its exact case in the lab. All numbers are new (disposition **replaced**, 1.5). Cams turn counter-clockwise; followers are in line unless stated; "base" is the base circle radius. Worked problems reveal steps one at a time; practice problems check each answer and give hints on request (master U8). Answer checks use 3.6.

**Plan case names and IDs here:** C05-W1 = C05-P001; C05-W2 = C05-P002; C05-P1 = C05-P003; C05-P2 = C05-P004; C05-P005 to C05-P010 are new (finding C05-R3 for the completed P1 program; C05-P010 gives the flat-face rule its practice case, finding C05-R11).

| ID | Type | Method | Given | Answer | Fixture |
|---|---|---|---|---|---|
| C05-P001 | Worked | Limit check; four changes and their costs | The design brief: base 30, roller 10, lift 20 mm; rise 120° SHM, dwell 60°, return 60° SHM, dwell 120°; limit 30° | 17.0° at 52.3° (rise), 31.5° at 213.8° (return, over). Base 32.92 mm (prime 42.92); or the line 1.70 mm to the left (rise 18.9°); or a return over 63.64° (bottom dwell 116.36°); laws: 3-4-5 36.1°, cycloidal 37.8°, uniform acceleration 37.4°: all worse | C05-F1, C05-F2, C05-F4 to C05-F8 |
| C05-P002 | Worked | Undercut test; nose formula; flat face | The same brief, roller 10, then a flat face, base 30 | Smallest convex pitch radius 24.00 mm at 180°, cam 14.00 mm: not undercut. Returns of 45°, 35°, 30°: 16.36, 11.09, 8.57 mm; the 30° return is undercut; the point comes at 32.86°. Flat face: least Rb + s + s″ = −40.00 mm, base must exceed 70 mm; face at least 45.00 mm | C05-F3, C05-F10 to C05-F14 |
| C05-P003 | Practice | Limit check; least base for a limit; undercut test | Cycloidal rise of 25 mm in 100°, dwell 40°, cycloidal return in 120°, dwell 100°; base 28, roller 9; limit 30° | Rise 30.7° at 44.8° (over), return 26.4°. Least base 29.39 mm (30 mm whole; the return then 25.7°). Smallest convex pitch radius 32.75 mm at 73.1°, cam 23.75 mm: not undercut | C05-F18 |
| C05-P004 | Practice | Laws by their peaks | Lift 18 mm in 80° at 25 rad/s: SHM, cycloidal, 3-4-5 | Stroke 0.0559 s. SHM 0.506 m/s, 28.5 m/s², 1600 m/s³, step 28.5 m/s² at each end; cycloidal 0.645, 36.3, 4080, no step; 3-4-5 0.604, 33.3, 6200, no step | C05-F17 |
| C05-P005 | Worked | Least base for both rules | The brief cam with the return in 30° (dwell 150°), roller 10; limit 30° | Base 30: undercut (8.57 mm against 10) and 50.8° on the return. No undercut needs base 35.21 mm (nose quadratic); 30° needs 84.40 mm. The pressure angle governs: 85 mm whole | C05-F19, C05-F20 |
| C05-P006 | Practice | Least base for both rules | The C05-P003 follower with the return in 50° cycloidal (dwell 170°); limit 30° | Base 28: rise 30.7°, return 49.9°; smallest convex pitch radius 15.92 mm at 150.3°: not undercut. No undercut needs only 8.75 mm; 30° needs 78.38 mm, so 79 mm (rise 16.0°, return 29.8°) | C05-F21 |
| C05-P007 | Worked | Limit check for a swinging follower; offered changes | The C04 preset swinging follower (pivot 85, arm 75, base 30, roller 10, swing 15°) with the return in 60°; limit 30° given in the problem | Return 35.5° (over), rise 12.6°; smallest convex pitch radius 24.27 mm, not undercut. Offered: base 35 with pivot 90, 31.1°; return 75°, 30.8°; return 80°, 29.5°. The 80° return meets it, and costs 20° of bottom dwell | C05-F22, C05-F23 |
| C05-P008 | Practice | Roller size with the base kept | The brief cam, base 30; limit 30° | Rollers 5, 10, 15, 20, 30 mm give 34.4°, 31.5°, 29.0°, 26.9°, 23.4° on the return and leave 15.86, 14.00, 12.26, 10.62, 7.65 mm for the cam. Least roller 12.92 mm, so 13 mm (30.0° to one decimal, 29.96°; cam 12.94 mm) | C05-F9 |
| C05-P009 | Worked | Laws compared on one rise | A 20 mm rise over 120° in 0.100 s (200 rev/min); base 30, roller 10, in line; only the rise is compared | SHM 0.314 m/s, 9.87 m/s², 310 m/s³, step 9.87 m/s², 17.0°, 43.64 mm; uniform acceleration 0.400, 8.00, jerk zero between joins and not finite at them, step 8.00, 20.9°, 37.02 mm; cycloidal 0.400, 12.6, 790, no step, 21.2°, 38.86 mm; 3-4-5 0.375, 11.5, 1200, no step, 20.0°, 40.00 mm (radii: tightest on the rise, c05 L247 to L250) | C05-F16 |
| C05-P010 | Practice | Flat-face rule on a new program | Base 30 mm, flat face; lift 12 mm, SHM rise 90°, dwell 30°, SHM return 60°, dwell 180° | With base 30 the least Rb + s + s″ is −12.00 mm at 120°: the cam turns back from 120° to 133.8°; the base must exceed 42 mm; the face at least 30.00 mm (12 mm right, 18 mm left) | C05-F39 |

**C05-P001 (worked)** (c05 L10 to L51; ch04 L261 to L301).

1. The pressure angle over one turn (C03): it is zero on the dwells, 13.9° at 30°, 16.7° at 60°, and on the quicker return −31.0° at 210° (the push leans to the right) (c05 L12 to L23).
2. Largest: 17.0° at 52.3° on the rise, 31.5° at 213.8° on the return (c05 L24, L25). The return is over 30°.
3. Base circle: 20, 30, 40, 50, 60 mm give 37.8°, 31.5°, 26.9°, 23.4°, 20.7° on the return (c05 L32 to L36). The least that gives 30.0° is 32.92 mm; cost: the cam is 2.9 mm larger in radius (c05 L37).
4. Offset: the line 1.70 mm to the left gives 30.0° on the return; cost: the rise goes from 17.0° to 18.9°. With 7.33 mm to the left both are 25.0° (c05 L38, L44). To the right makes the return worse: 35.8° at 5 mm (c05 L42).
5. Longer return: over 63.64° gives 30.0°; cost: the bottom dwell shrinks to 116.36° (c05 L45).
6. Another law on the return: every law without a step in acceleration is worse (3-4-5 36.1°, cycloidal 37.8°, uniform acceleration 37.4°) (c05 L48 to L50). Uniform velocity is not available with a roller (C03).

**C05-P002 (worked)** (c05 L27, L63 to L85; ch04 L277, L302 to L338).

1. The pitch curve's smallest convex radius is at the tip, where the return starts: s″ = −90 mm, r = 60 mm, ρ = 60²/(60 + 90) = 24.00 mm (c05 L74).
2. Cam there: 24.00 − 10 = 14.00 mm. Not undercut (c05 L27).
3. Quicker returns: 45° gives 16.36 mm (6.36 left), 35° gives 11.09 mm (1.09 left), 30° gives 8.57 mm: less than the roller, undercut (c05 L67 to L70). The cam comes to a point at a return of 32.86° (c05 L71).
4. A larger roller on base 30: 5, 10, 15, 20, 30 mm leave 15.86, 14.00, 12.26, 10.62, 7.65 mm for the cam (c05 L78 to L82).
5. Flat face, base 30: s + s″ is least at the start of the return, 20 − 90 = −70 mm, so Rb + s + s″ = −40 mm: the cam turns back from 180° to 200°; the base must exceed 70 mm. The touching point goes 15.00 mm right and 30.00 mm left: a face at least 45.00 mm (c05 L83, L84).

**C05-P003 (practice).** A cycloidal rise of 25 mm over 100°, dwell 40°, cycloidal return over 120°, dwell 100°; base 28 mm, roller 9 mm, in line; limit 30°. Is it over the limit? What base circle brings it to 30°? Is it undercut?
Hints: "Check both strokes; the shorter one with the same lift is usually worse." "The lab's 'Find the least' gives the base circle."
Solution (c05 L100 to L105; ch04 L353 to L355): rise 30.7° at 44.8°, return 26.4°: the rise is over. Least base 29.39 mm (prime 38.39 mm), so 30 mm; with 30 mm the return is 25.4°. Smallest convex pitch radius 32.75 mm at 73.1°, cam 23.75 mm: not undercut.
Feedback: "29 mm": "29 mm leaves the rise just over 30°; round up." "38.39": "That is the prime circle; take off the roller."

**C05-P004 (practice).** Lift 18 mm in 80° at 25 rad/s. Compare simple harmonic, cycloidal and the 3-4-5 polynomial by peak velocity, peak acceleration and peak finite jerk, and say which have a step in acceleration at the ends.
Hints: "Stroke time T = β/ω." "Peaks: SHM (π/2, π²/2, π³/2) × h/T, h/T², h/T³; cycloidal (2, 2π, 4π²); 3-4-5 (15/8, 10/√3, 60) (Follower motion laws)."
Solution (c05 L94 to L97; ch04 L356 to L360): T = 0.0559 s; SHM 0.506 m/s, 28.5 m/s², 1600 m/s³, step 28.5 m/s²; cycloidal 0.645, 36.3, 4080, none; 3-4-5 0.604, 33.3, 6200, none.

**C05-P005 (worked)** (c05 L106 to L118).

1. The brief cam with a 30° return, base 30: smallest convex pitch radius 8.57 mm, less than the 10 mm roller: undercut. The return also reaches 50.8° (c05 L107).
2. No undercutting by the nose formula: s″ = −360 mm at the tip. The pointed cam has ρ = Rr: r² = Rr(r − s″), r² − 10r − 3600 = 0, r = 65.21 mm, so the prime circle is 65.21 − 20 = 45.21 mm and the base 35.21 mm (c05 L108).
3. Check with the lab's search: 35.21 mm, a point at 180° (c05 L109); base 35 is still undercut, 36 is not (c05 L112, L113).
4. The 30° limit needs base 84.40 mm (c05 L110). The larger governs: 85 mm whole.
5. Cost: a cam more than twice the radius. A longer return would be cheaper (P001 step 5).

**C05-P006 (practice).** The C05-P003 follower with the return shortened to 50° cycloidal (dwell 170°); limit 30°. Is it undercut? What base circle meets both rules?
Hints: "The cycloidal s″ is zero at the start of the return, so the nose formula gives ρ = r there: look for the tightest bend elsewhere." "Run both searches; take the larger."
Solution (c05 L119 to L126): base 28: return 49.9°, smallest convex pitch radius 15.92 mm at 150.3°: not undercut. No undercut needs only 8.75 mm; 30° needs 78.38 mm; 79 mm whole (rise 16.0°, return 29.8°).
Feedback: nose formula used at the tip: "Here s″ is zero at the tip, so the formula gives ρ = r there; the tightest bend is at 150.3° (misconception g)."

**C05-P007 (worked)** (c05 L127 to L134, L143).

1. The swinging follower of Oscillating roller cam with a 60° return: rise 12.6°, return 35.5° at 210.0°: over a stated 30° limit (c05 L128).
2. Smallest convex pitch radius 24.27 mm at 180°, more than the roller: not undercut (c05 L128).
3. A larger base circle with the pivot and arm kept makes it worse: base 35 gives 35.7°, because the arm no longer starts square to the line from the cam centre to the roller's centre (c05 L134). With the pivot moved to 90 mm as well: 31.1° (c05 L129).
4. Longer returns: 75° gives 30.8°, 80° gives 29.5° (c05 L130, L131). The 80° return meets the limit; cost: the bottom dwell falls from 120° to 100°.

**C05-P008 (practice).** The brief cam keeps its 30 mm base circle. What roller brings the return to 30°, and what is left for the cam?
Hints: "A larger roller enlarges the prime circle." "Check the cam's radius left: pitch radius less roller."
Solution (c05 L52 to L61): least roller 12.92 mm, so 13 mm: return 29.96°, cam radius left 12.94 mm (against 14.00 mm with the 10 mm roller).
Feedback: "12 mm": "12 mm still gives 30.5°."

**C05-P010 (practice).** A flat-faced follower on a 30 mm base circle: lift 12 mm, simple harmonic rise over 90°, dwell 30°, simple harmonic return over 60°, dwell 180°. Does the cam turn back on itself? What base circle does the face need, and how long must it be?
Hints: "A flat face needs Rb + s + s″ to stay positive; look where s is large and s″ most negative." "s″ = −h π²/(2β²) at the start of the return, s″ on the rise end is the same formula with the rise angle."
Solution (c05 L236 to L244): at the end of the rise s + s″ = 12 − 24 = −12 mm; at the start of the return 12 − 54 = −42 mm; so Rb + s + s″ = −12 mm and the cam turns back from 120° to 133.8°. The base must exceed 42 mm. The touching point goes 12 mm right and 18 mm left, so the face is at least 30 mm.
Feedback: "54": "That is s″ alone; add the lift already reached." "12": "That is the end of the rise; the start of the return is lower."

**C05-P009 (worked)** (c05 L88 to L93, L247 to L250; ch04 L346 to L351).

1. Lift 20 mm in T = 0.100 s. Peaks are (coefficient) × h/T, h/T², h/T³ (C02).
2. SHM: 0.314 m/s, 9.87 m/s², 310 m/s³, and a step of 9.87 m/s² where it meets each dwell: its jerk is not finite there.
3. Uniform acceleration: the smallest peak acceleration, 8.00 m/s², but a step of 8.00 m/s² at each end and of 16.0 m/s² at mid-stroke; jerk zero between the joins and not finite at them (finding C05-R9).
4. Cycloidal and 3-4-5: no step. Their price: peak velocity 0.400 and 0.375 m/s, acceleration 12.6 and 11.5 m/s², and on the rise 21.2° and 20.0° against SHM's 17.0°; the pitch curve's smallest radius on the rise is 43.64 mm (SHM), 37.02 (uniform acceleration), 38.86 (cycloidal) and 40.00 mm (3-4-5) (c05 L247 to L250). The radii at c05 L90 to L93 (36.00, 32.61, 31.61, 32.98 mm) are the smallest over the whole chapter cam, with the law on both strokes and a 90° return; the tightest bend there is on the return (finding C05-R4 compares 32.61 with the plan's 32.64).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective; one question at a time; free retry; hints on request (two rungs); feedback per item for the common slips (master L1, U8). Every numeric slip listed was computed and confirmed to fall outside the answer rule (c05 L145 to L185).

| ID | LO | Type | Learner wording | Accepted answer | Hints | Feedback on slips |
|---|---|---|---|---|---|---|
| C05-P101 | LO1 | Calculate; choose one; calculate | "In line, base 12 mm, roller 8 mm; lift 16 mm, simple harmonic rise over 90°, dwell 30°, simple harmonic return over 120°, dwell 120°; limit 30°. (a) Largest pressure angle? (b) Which change meets the limit: the line 4 mm to the right, a rise over 100° (the last dwell becomes 110°), or a cycloidal rise? (c) The largest pressure angle after it." | (a) 30.8° (rise); (b) a rise over 100°; (c) 28.2° (c05 L146 to L152) | 1: "Check both strokes." 2: "Moving the line helps the rise and hurts the return." | 29.7: "That is at mid-rise; the largest is a little before it." 38.7: "Add the lift reached to the prime radius." (b) right: "The return becomes 31.6°." (b) cycloidal: "Cycloidal rises faster in its middle: 37.0°." (c) 24.1: "That is the return." |
| C05-P102 | LO1 | Choose one, then calculate two boxes | "In line, base 30 mm, roller 10 mm, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°. (a) To which side should the follower line move to lower the return? (b) With it 3 mm to that side, the largest angle on the return and on the rise." | (a) left; (b) 28.9° and 20.3° (c05 L153 to L155) | 1: "On a return s′ is negative." 2: "tan φ = (s′ − e)/(d + s)." | 34.1, 13.7: "That is 3 mm to the right." 31.5, 17.0: "That is in line." |
| C05-P103 | LO2 | Calculate, two boxes | "In line, base 25 mm, roller 12 mm, lift 18 mm; a simple harmonic return over 50° starts straight after the top dwell. (a) Radius of the pitch curve at the tip. (b) Radius left for the cam there." | (a) 17.62 mm; (b) 5.62 mm (c05 L156 to L159) | 1: "s″ = −h π²/(2β²) at the start of the return." 2: "ρ = r²/(r − s″), r = Rp + h." | −49.1: "Subtract s″: it is negative." 8.91: "r is the prime radius plus the lift, 55 mm." 55: "That is r itself." 17.62 for (b): "Take off the roller." |
| C05-P104 | LO2 | Calculate | "A flat face, base 25 mm; lift 15 mm, simple harmonic rise over 100°, dwell 20°, simple harmonic return over 70°, dwell 170°. The table gives s and s″ at the ends and middles of the strokes. What is the least base circle the flat face needs?" | 34.59 mm (c05 L160 to L168) | 1: "Add s and s″ in each row." 2: "The base must exceed minus the least value." | 49.59: "Use s + s″, not s″ alone." 9.30: "That is the end of the rise; the start of the return is lower." 59.59: "That is the answer plus the base." |
| C05-P105 | LO3 | Calculate | "A cam in line, roller 8 mm; lift 16 mm, simple harmonic rise over 90°, dwell 30°, simple harmonic return over 120°, dwell 120°. What is the least base circle, in whole millimetres, that keeps the pressure angle at or below 30°? Use the lab." | 13 mm (12.84 mm) (c05 L169 to L171) | 1: "Use Find the least." 2: "Round up." | 12: "Rounded down: 12 mm is over the limit." 21: "That is the prime circle." |
| C05-P106 | LO3 | Calculate | "In line, roller 12 mm, lift 20 mm; a simple harmonic return over 40° starts straight after the top dwell. By the nose formula, the least base circle that is not undercut." | 23.66 mm (c05 L172 to L174) | 1: "Pointed when ρ = Rr: r² = Rr (r − s″)." 2: "Base = r − h − Rr." | 35.66: "That is the prime circle." 55.66: "That is r." 43.66: "Take off the lift too." |
| C05-P107 | LO4 | Choose all that apply | "Which laws have no step in acceleration at the ends of a stroke: uniform velocity, simple harmonic, uniform acceleration, cycloidal, 3-4-5 polynomial?" | Cycloidal and 3-4-5 polynomial, exactly (c05 L175 to L181) | 1: "Look at the acceleration where the stroke meets the dwell." 2: "Uniform velocity's velocity jumps there, so its acceleration is not finite." | Uniform velocity: "Its velocity jumps; its acceleration is not finite there." Simple harmonic: "Its acceleration starts at its peak." Uniform acceleration: "Its acceleration is steady, but it jumps where the stroke meets the dwell." |
| C05-P108 | LO4 | Calculate, two boxes | "Lift 15 mm in 90° at 30 rad/s. Peak acceleration with simple harmonic motion and with cycloidal motion." | 27.0 and 34.4 m/s² (c05 L182 to L184) | 1: "T = β/ω, β in radians." 2: "SHM π²/2 × h/T², cycloidal 2π × h/T²." | 0.0082: "Use the angle in radians." 1.80: "2π h/T is not an acceleration; divide by T²." |

The answer rule for C05-P108 uses atol 0.02 m/s² with rtol 1%. Learner screens show the objective in words, not these IDs (master U8).

### 3.6 Answer rule and tolerances

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected|, in the unit printed beside the field. Proposed `[New]`, pending FC-7: rtol 0.01; atol 0.02 mm, 0.2°, 0.02 m/s². A whole-millimetre answer is marked exactly. Choices are marked on the exact set. The printed answer is always accepted. Every listed slip is rejected (c05 L185).

### 3.7 Construction contract (master L3)

None in C05. Master L3 requires a learner-built construction "when required"; plan CG1 places the cam constructions in C03 and C04, and C05 judges cams the learner has already learned to draw. The cam drawing in the Experiment is the model's, labelled as such (4).

### 3.8 Recap (route `summary`)

| Item | Content |
|---|---|
| The three numbers | The largest pressure angle of each stroke; the smallest radius left for the cam; the steps in acceleration |
| Changes | Base circle (larger cam), offset (helps one stroke, hurts the other), longer stroke (less dwell), larger roller (less cam left), smoother law (higher peaks) |
| Undercutting | Pitch curve's convex radius less than the roller: undercut; equal: pointed; at the tip of an in-line cam ρ = r²/(r − s″); flat face needs Rb + s + s″ > 0 |
| Least base circle | Find it for each rule and take the larger; round up to a whole millimetre |
| Take-away (draft) | "A cam that can be drawn is not always a cam that can work." |
| Limitations | Perfect parts, always in contact; the 30° figure is a guide (FC-4); one change at a time |
| Misconceptions corrected | (a) to (g) of 1.3 |
| Next | The end of the Cams family, shown with its real status (master U8) |

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7). Only differences and content details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern stage-first: primary slot the cam (from C03 or C04, true shape, CF1, CF2), secondary the pressure-angle plot over one turn. Activity row, instruction, stage (side by side at 900 px or more; stacked, cam first, below), observation, five controls (V2). Mobile order: instruction, cam, plot, observation, controls, More. Essential controls: the activity's slider or choice, Play/Pause, Reset this, the activity's action ("Find the least" in activity 1), More, Next. Advanced (in More): the displacement diagram, the sweep tables, the equations of 2.2, the searches for both rules, the laws table, "Change the cam" |
| Parameter schema | 2.6. One slider at a time in activity 1, each with its range in 3.3 and whole-unit steps; the limit field (20° to 45°) in More only. Commit on release or Enter recomputes (master U4); sentences of 2.8 for invalid drafts. Hidden effective values (the upstream snapshot, the grid of 2.4) are listed in More and in the export |
| Pressure-angle plot | |φ| in degrees against cam angle 0° to 360° (CP2), fixed range 0° to 60° in every activity (the largest shown is 50.8°, c05 L107), with the strokes named; the side of the lean in words in the table; the limit line dashed and labelled "guide figure {limit}°" (CD-10); the part over the line marked by a thicker line and the word "over", never by colour alone (master U6). Peaks from the owner's closed form, never the largest sample (CP5) |
| Cam drawing | The owner's model points (C03 SSOT 2.9, C04 SSOT 2.9); an undercut stretch dotted and labelled "cannot be cut"; a pointed tip ringed; the pitch curve's tightest convex point marked with its fitted circle on request (C05-C3) |
| Laws | Activity 3: acceleration plot of the chosen law (C02's query) over the rise and the wait at the top, the return left out because it has its own law; range −20 to +20 m/s² for every law offered (largest on the rise 12.6 m/s², c05 L92, stated from C02's stroke peaks), steps drawn as CP4 says |
| Searches | "Find the least" shows the grid's crossing and the refined value, the whole-millimetre answer, and the search state sentence of 2.8; never an answer without its state |
| Playback | Play turns the cam at one turn in 6 s on screen, labelled as slowed down; rates are at the declared speed (V5). Drag to turn; arrow keys 5°; entry paused at θ = 0 (X8) |
| Visualisation policy (U7) | `2d-only` (the starter's proposal, plan CV1): judging a plate cam needs its outline, its plots and its numbers; depth adds nothing. No 3D dependency or asset. No Plant visit (CD-8) |
| Accessibility | Every plot has a table of exact values (CP7); the over-limit part is named in words; the search result is read out as a sentence; keyboard routes for every slider and choice (master U6) |
| Invalid and recovery | Sentences of 2.8; previous result labelled "previous" and export disabled until a valid commit (master U4); Reset this always visible (X4) |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup:** `topicId` "C05"; `modelId` "c05-cam-design"; `modelVersion`; `schemaVersion` 1; `contentVersion`; `conventionId`; `parametersSI` (every key of 2.6, with the upstream cam snapshot in full); `solverConfig` `{ method: "grid and bisection", modelC02: "0.1.0", modelC03: "0.1.0", modelC04: "0.1.0" }`; `assumptions`; `runId` (SHA-256 of the canonical snapshot); `upstream` (each owner's `modelId`, `modelVersion` and `runId` for the case, and the number of owner runs a search made); `status`; `outputs` (every run output of 2.7, with the search state and grid crossings); `learnerNote`; `createdAt`. No personal data, no score.

**CSV:** one row per sweep or grid point: `row,change,value_si,value_display,unit,phi_rise_rad,phi_rise_deg,phi_return_rad,phi_return_deg,meets_limit,pitch_curve_radius_min_m,pitch_curve_radius_status,cam_radius_m,verdict`; `pitch_curve_radius_min_m` empty with status `not-convex` where the owner gives no convex radius; full precision; UTF-8; RFC 4180; formula-like text cells prefixed with an apostrophe. A second CSV is the owner's sample table for the case (C03 SSOT 4.1, C04 SSOT 4.1).

**Print record:** objective, the cam and its limit, the pressure-angle plot with the line, the change made and its search state, the costs, assumptions (C05-C7), conclusion (the activity's observation sentence).

**Import:** re-validate and re-solve under the current models of C02 to C05; reject unsupported versions, out-of-domain values and imported results (master E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the two reference scripts, never from an application model (master S4). Tolerance: 2.9. Full-precision values are in c05 output at the lines cited; the chapter output's printed digits are cited where it holds the value (257 of 258 checked values agree; the one that does not is C05-F16, c05 L234). Chapter lines cited only for their wording (ch04 L259, L260, L302, L311, L322, L339, L346, L352) were read, not digit-checked. Unless stated, the case is the design brief: base 30 mm, roller 10 mm, in line, lift 20 mm; rise 120° SHM, dwell 60°, return 60° SHM, dwell 120°; counter-clockwise; limit 30°.

| ID | Effective inputs and query | Expected outputs or status | Source (line) and independent method | Purpose |
|---|---|---|---|---|
| C05-F0 | Starter hand-check: pitch circle 40 mm, roller 5 mm | Pitch circle κ = 25 m⁻¹ (24.999999999999996, three-point 24.999999999999854); the cam is the 35 mm circle, κ = 28.571428571428573 m⁻¹ by κ/(1 − Rrκ) (28.57142857142857 direct). The starter's 25 m⁻¹ is the **pitch** circle's | c05 L4 to L7; ch04 L8, L9 (plan H-02) | Starter check kept, the circle named (finding C05-R1) |
| C05-F1 | Brief, stations 0° to 330° | s, s′, r, φ, ρ at every 30°: for example 30°: 2.9289321881345245 mm, 10.606601717798213 mm/rad, 42.928932188134524 mm, 13.878322566115498°, 62.435751126776225 mm; 210°: φ −30.963756532073543°, ρ 46.10520102900939 mm; 180° (after): ρ 23.999999999999993 mm | c05 L12 to L23 (A against B1 at 24 angles, c05 L225, L226); ch04 L263 to L274 | Consumed values on the preset |
| C05-F2 | Brief, largest pressure angles | Rise 17.023866184995768° at 52.308693978123°; return 31.482154105293866° at 213.84565301093846° (signed negative); limit check: rise meets, return over | c05 L24 to L26 (B1 grid and golden 17.02386618500034, 31.482154105299355); ch04 L275, L276 | LO1 nominal |
| C05-F3 | Brief, curvature | Smallest convex pitch radius 23.999999999999993 mm at 180° (B1 23.99999905840268); cam 14.0 mm; least curvature −31.25 m⁻¹ at 240°; least σ 30.0 mm/rad; not undercut | c05 L27 to L29; ch04 L277, L278 | LO2 nominal |
| C05-F4 | Base sweep 20, 30, 40, 50, 60 mm | Rise / return: 21.17130272610359 / 37.76124390703505, 17.023866184995768 / 31.482154105293866, 14.227317837711077 / 26.88922669008246, 12.216348839727269 / 23.413224446370545, 10.70167481970333 / 20.704811054635435° | c05 L32 to L36; ch04 L281 to L285 | Sweep |
| C05-F5 | Least base radius for 30° | `found`, 196 grid points, 1 crossing; 32.91502622129201 mm (B1 32.915026221338685); whole 33 mm | c05 L37; ch04 L286 | Search |
| C05-F6 | Offset | 1.7039546155424432 mm to the left (B1 1.7039546155477625) gives 30°, rise 18.88209899068122°; offsets −15, −10, −5, +5, +10 mm as c05 L39 to L43; equal 25.034236426769844° at 7.325551258856193 mm left | c05 L38 to L44; ch04 L287 to L294 | Offset, LO1 cost |
| C05-F7 | Return angle | 63.63961030678931° (B1 63.639610306814376) gives 30°; bottom dwell 116.36038969321069° | c05 L45; ch04 L295 | Stroke angle |
| C05-F8 | Laws on the 60° return | SHM 31.482154105293866°, 24.0 mm; P345 36.09760477941262°, 22.137176973452735 mm; CYC 37.83554767045161°, 21.210367517607086 mm; PAR 37.37779161177816°, 27.02424550752088 mm. UV: not offered with a roller (C03 `unsupported`); the reference value 25.522834353551847° is not a display fixture | c05 L47 to L51; ch04 L297 to L301 | Law change; C05-R13 |
| C05-F9 | Roller sweep, base 30 (C05-P008) | Rollers 5, 10, 12, 13, 15, 20, 30 mm: return 34.36289383300123 … 23.413224446370545°; cam left 15.862068965517231 … 7.6470588235294095 mm; least roller 12.915026221292011 mm, cam left 12.97059550104664 mm | c05 L54 to L61 | Roller search |
| C05-F10 | Return 90, 60, 45, 40, 35, 30° | Smallest convex pitch radius 36.0, 24.0, 16.36363636363636, 13.714285714285715, 11.094339622641515, 8.571428571428578 mm at 180° (B1 within 3.9e-8 relative); verdicts follows ×5, turns-back | c05 L65 to L70; ch04 L304 to L309 | Named state `turns-back` |
| C05-F11 | Pointed boundary | Return 32.86335345030996° | c05 L71; ch04 L310 | `sharp-point` |
| C05-F12 | Nose formula, r = 60 mm | s″ −40, −90, −160, −360 mm; ρ 36.0, 24.0, 16.36363636363636, 8.571428571428571 mm, equal to the general formula | c05 L73 to L76 (C against A, 8.1e-16, c05 L223); ch04 L312 to L315 | Hand method |
| C05-F13 | Roller 5, 10, 15, 20, 30 mm on base 30 | Pitch radius 20.86206896551723, 24.0, 27.258064516129018, 30.624999999999993, 37.647058823529406 mm; cam 15.862068965517231, 14.0, 12.25806451612902, 10.624999999999991, 7.6470588235294095 mm | c05 L78 to L82; ch04 L317 to L321 | Misconception (b) |
| C05-F14 | Flat face, base 30 | Width 45.000000000000014 mm (15.0 right, 30.0 left); least Rb + s + s″ −40.00000000000005 mm at 180°; base must exceed 70.00000000000004 mm (B1 table 69.99972586387086); negative 180° to 200° | c05 L83, L84; ch04 L324 to L338 | Flat-face rule (consumed from C03) |
| C05-F15 | Flat face, chapter cam | Least Rb + s + s″ 10.000000000000002 mm; base must exceed 20 mm; face 35 mm | c05 L85; ch04 L344, L345 | Comparison |
| C05-F16 | Laws on the chapter rise | Peaks v, a, finite j, step in a, rise φ, smallest convex ρ: SHM 0.3141592653589793, 9.869604401089356, 310.0627668029981, 9.869604401089356, 17.023866184995768°, 36.0 mm; PAR 0.4, 8.0, 0, 8.0, 20.905450060323783°, **32.60643656550803 mm** (ch04 prints 32.636); CYC 0.4, 12.56637061435917, 789.5683520871485, 0, 21.22302620118902°, 31.6108204017442 mm; P345 0.375, 11.547005383792515, 1200, 0, 20.030553560188586°, 32.978349691543514 mm. Those radii are over the whole program (on the return); on the rise alone 43.63636363636363, 37.02405682241943, 38.856750675831954 and 40.00000000000001 mm | c05 L90 to L93, L234, L235 (B1 at the join 32.60643549923833) and L247 to L250; ch04 L348 to L351 | LO4; finding C05-R4 |
| C05-F17 | C05-P004 | T 0.05585053606381854 s; SHM 0.5062500000000001 m/s, 28.476562500000007 m/s², 1601.8066406250007 m/s³; CYC 0.6445775195221762, 36.25748547312242, 4078.9671157262724; P345 0.6042914245520402, 33.316332361113766, 6199.286643053378 | c05 L94 to L97; ch04 L356 to L360 | LO4 practice |
| C05-F18 | C05-P003 | Rise 30.726434184742008° at 44.79150888667798°, return 26.350009334297965°; least base 29.385049126653485 mm (B1 29.385049126631433), whole 30, and at 30 mm the return is 25.411821474538886°; smallest convex ρ 32.745660163447965 mm at 73.13743714818418° | c05 L100 to L105; ch04 L353 to L355 (rise values) | Practice, completed program (C05-R3) |
| C05-F19 | C05-P005 | Base 30: ρ 8.571428571428578 mm, return 50.76847951640772°, turns-back; nose quadratic base 35.20797289396145 mm; search 35.207972893961156 mm (B1 35.20797175734973), sharp point; 30° needs 84.4030650891059 mm; whole 85 mm; bases 35, 36: turns-back, follows | c05 L106 to L116 | Both rules |
| C05-F20 | C05-P005 drop test on the cam as cut (B2) | Base 30: roller below the program by 0, 0.0112, 0.0220, 0.0240, 0 mm at 179.7°, 180.3°, 181°, 182°, 185°; largest 0.0249 mm at 181.6°; at the least base there is no loop and it is 0 | c05 L117, L118 (B2: the corner of the profile and a loop-free polygon, independent of the model) | Undercut seen by a drop test |
| C05-F21 | C05-P006 | Base 28: return 49.929062364398256° at 167.604°, ρ 15.915060260858333 mm at 150.287°, follows; no undercut 8.754344314665557 mm (B1 8.75434434387); 30°: 78.37595088010175 mm (B1 78.37595088020952); whole 79: rise 16.006053988057246°, return 29.843732956138386° | c05 L119 to L126 | Practice; misconception (g) |
| C05-F22 | C05-P007 swinging | As given return 35.53433628660828° at 209.994°, rise 12.556402571689363°, ρ 24.267940710740817 mm; base 35 pivot 90: 31.120261281386032°; return 75: 30.778541279491566°; return 80: 29.51804483041055°; return 90: 27.359145768192977° | c05 L127 to L132 (A against B1 at four angles each, c05 L230, L231) | Swinging limit check |
| C05-F23 | Swinging, base 20 to 45 mm | Return 36.478306, 35.740976, 35.534336, 35.71048, 36.176152 …°: least at base 30; one change of direction over base 15 to 60 mm | c05 L133, L134, L143 | `search-needs-translating`; misconception (f) |
| C05-F24 | Monotonicity of the searched quantities | 0 steps against the expected direction in six sweeps | c05 L136 to L142 | Search policy |
| C05-F25 | C05-P101 | 30.80698111710518°; rise 100: 28.220512053403723° (meets); 4 mm right return 31.588048252969696°; cycloidal 36.98173422095193° | c05 L146 to L152 | Assessment LO1 |
| C05-F26 | C05-P102 | 28.86745067211817° and 20.295219173691805° | c05 L153 to L155 | Assessment LO1 |
| C05-F27 | C05-P103 | s″ −116.64000000000003 mm; 17.62409694709857 mm (general 17.624096947098582); cam 5.624096947098572 mm | c05 L156 to L159 | Assessment LO2 |
| C05-F28 | C05-P104 | Least s + s″ −34.59183673469385 mm at 120° (C: −34.59183673469388); base must exceed 34.59183673469385 mm | c05 L160 to L168 | Assessment LO2 |
| C05-F29 | C05-P105 | 12.844410203711506 mm; whole 13 | c05 L169 to L171 | Assessment LO3 |
| C05-F30 | C05-P106 | 23.65883607174054 mm (search 23.658836071740105) | c05 L172 to L174 | Assessment LO3 |
| C05-F31 | C05-P107 | Acceleration coefficients at u = 0: 0, 4.934802200544679, 4, 0, 0 | c05 L175 to L181 | Assessment LO4 |
| C05-F32 | C05-P108 | 27.000000000000004 and 34.37746770784939 m/s² | c05 L182 to L184 | Assessment LO4 |
| C05-F33 | Invalid inputs (11 cases) | `valid`, `limit-range` ×2, `not-a-number`, `unknown-change`, `range-order`, `search-needs-translating`, `valid`, `unknown-cam-model`, `unknown-key`, `missing-key` | c05 L188 to L198 | 2.6, 2.8 |
| C05-F34 | Search states | `found` 32.915 mm; `found` 121.49272073258771 mm for 12°; `already-meets` from 40 mm; `not-in-range` for 10° with the search ending at 100 mm; `already-meets` for no undercutting on the chapter cam | c05 L200 to L204 | Search states |
| C05-F35 | Curvature identities | (1) both forms 5.7e-16; σ = (1 − dφ/dθ)(ρ − Rr) to 3.2e-14 | c05 L207, L208 | Properties |
| C05-F36 | Prime circle kept at 40 mm | The pressure angle does not depend on the roller (rollers 5 and 15, offsets −10, 0, +10 mm); pitch radius 24.0 mm both; cam 19.0 and 9.0 mm | c05 L209, L210 | Misconception (b) |
| C05-F37 | Dwell curvature and the join | 25 and 16.666666666666668 m⁻¹; at 180°: 16.666666666666668 before, 41.66666666666668 after | c05 L211, L212 | Sign and joins |
| C05-F38 | Two-method agreement and chapter digits | The seventeen figures of c05 L215 to L231; 257 of 258 chapter values agree, the one difference named | c05 L214 to L235 | Evidence of 2.9 |
| C05-F39 | C05-P010: base 30, flat face, lift 12 mm, rise 90 SHM, dwell 30, return 60 SHM, dwell 180 | s + s″ −12 mm at the rise end, −42 mm at the return start; least Rb + s + s″ −12 mm at 120°; base must exceed 42 mm; negative from 120° to 133.80320736975693°; face at least 30 mm (12 right, 18 left) | c05 L236 to L244 (A scan against the hand formula) | Flat-face practice (C05-R11) |

Coverage: nominal C05-F1 to C05-F5; limits and zero C05-F11, C05-F31; invalid C05-F33; singular and event C05-F10, C05-F11, C05-F19, C05-F37; search states C05-F34; properties C05-F35 to C05-F37; named states C05-F10, C05-F14, C05-F19, C05-F20; exact against approximate C05-F12, C05-F19, C05-F20, C05-F38; branch: none.

### 5.2 Properties and browser scenarios (for T2/T3; none executed)

Model tests at T2: every fixture of 5.1; a property test that each `found` value meets the rule and the grid point below it does not; that the combined rule equals the larger search; that a swinging case with a search change returns `search-needs-translating`; that every consumed value equals its owner's output for the same snapshot (no re-derivation); that no output is NaN or a fabricated number; sentence tests for 2.8 and 3.3. Browser scenarios at T3: entry state; each slider of activity 1 and "Find the least"; the return slider through the pointed value; the flat-face tip; the three laws; each invalid sentence and its recovery; export and re-import; 320, 768 and 1280 px.

### 5.3 Source answer discrepancies and rights

None recorded: no source was opened (1.5).

### 5.4 Traceability

| Objective | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C05-C1, C05-C2 | C05-A001 | C05-P001, C05-P007; C05-P008, C05-P003 | C05-P101, C05-P102 | C05-F1 to C05-F9, C05-F18, C05-F22, C05-F23, C05-F25, C05-F26 |
| LO2 | C05-C3, C05-C4 | C05-A002 | C05-P002; C05-P003, C05-P010 | C05-P103, C05-P104 | C05-F0, C05-F3, C05-F10 to C05-F15, C05-F27, C05-F28, C05-F35 to C05-F37, C05-F39 |
| LO3 | C05-C5 | C05-A002 (More) | C05-P005; C05-P006, C05-P003 | C05-P105, C05-P106 | C05-F5, C05-F19 to C05-F21, C05-F24, C05-F29, C05-F30, C05-F34 |
| LO4 | C05-C6 | C05-A003 | C05-P009; C05-P004 | C05-P107, C05-P108 | C05-F8, C05-F16, C05-F17, C05-F31, C05-F32 |

Distinct methods and their cases (master L2): limit check and changes, worked C05-P001 (sliding) and C05-P007 (swinging), practice C05-P008 and C05-P003; undercut test and nose formula, worked C05-P002, practice C05-P003 (and item C05-P103); flat-face rule, worked C05-P002 step 5, practice C05-P010 (and item C05-P104); least base for both rules, worked C05-P005, practice C05-P006; laws, worked C05-P009, practice C05-P004.

### 5.5 Reconciliation with the other specifications (revision 0.3)

| ID | From | Asks of C05 | Verdict | Where |
|---|---|---|---|---|
| C05-Q1 | C03-Q1 (C03 revision 0.3) | C03 exports the pitch curve's convex radius, so the curvature case is no longer blocked | Adopted | 2.5, 2.7, 2.10 |
| C05-Q2 | C04-Q2 (C04 revision 0.3) | C04 uses the same two names | Adopted | 2.5, 2.10 |
| C05-Q3 | C02-Q5 | Uniform velocity not offered with a roller is the follower owner's rule | No change | C05-R13 stands |
| C05-Q4 | C02 2.10 (items 1 to 3) | Consume laws, peaks, joins; non-whole return angles | No change needed | 2.6, 2.7 |
| C05-Q5 | C05-R11 (this file) | A practice problem for the flat face | Adopted | C05-P010, C05-F39, c05 L236 to L244 |

Found while writing the runtime draft (wave 1, 24 December 2026).

| ID | Gap | Settled as |
|---|---|---|
| C05-T1 | The reference dropped the roller on the drawn profile with its loop, which no cam can have: it gave "held off" above the program. A cutter the size of the roller leaves material that can only let the roller sit at or below its intended place | The reference drops on the cam as cut (c05 L117), fixture C05-F20 regenerated, 2.3 and 5.1 corrected. The drop tests of C03 and C04 are also of the drawn curve, and their text says so; they are not changed, and a screen must not present them as what a made cam does |
| C05-T2 | In C05-P003 "the return is then 25.7°" followed "so 30 mm" but was evaluated at 29.39 mm | Evaluated at 30 mm: 25.4° (c05 L104), 3.4, 5.1 and C05-F18 corrected. `draft/content.md`, solved problem C05-P003, corrected to match |
| C05-T3 | The end of the turn-back interval in C05-F39 was read off a 0.01° grid (133.8° for 133.803°) | The reference refines both ends by bisection; C05-F14 is unchanged. Fixture regenerated |
| C05-T4 | C05-F34 asked for a search with a limit of 5°, which 2.6 refuses as `limit-range` | The case is now 10° with the search ending at 100 mm (c05 L203). Fixture regenerated |
| C05-T5 | 2.6 does not say which keys are required, where an offset search starts when the cam already has an offset, or what a value the owner refuses counts as | `camModel`, `cam`, `limit`, `change` are required; `searchFrom` and `searchTo` are optional. The offset search is a distance from the centre line toward the side that lowers the larger stroke. A refused value does not meet the rule |
| C05-T6 | 2.7 gives the sweep tables only "for example" | Fixed in the model: base 20, 30, 40, 50, 60 mm; roller 5, 10, 12, 13, 15, 20, 30 mm; offset −15, −10, −5, 0, 5, 10, 15 mm; stroke angle 90, 60, 45, 40, 35, 30° on the larger stroke |
| C05-T7 | Nothing says what a flat face or knife edge does with a change it does not have | `unknown-change` for a roller change without a roller and an offset change with a flat face. A flat face runs no search: its base limit is C03's. The other changes keep their table |
| C05-T8 | 2.8 gives no codes for the valid states, one sentence for both base-circle searches, and a learner range for the limit | Codes `meets-limit`, `over-limit`, `turns-back`, `sharp-point`, `search-found`, `already-meets`, `not-in-range`, `non-monotone`; the two searches differ by field (`search.forLimit`, `search.noUndercut`) and a screen must name the rule; `limit-range` states the model range |
| C05-T9 | 2.7 does not say which stroke a law comparison changes | Each law is put on both strokes (C05-F8 and C05-F16 need both). A swinging row carries C04's angular velocity and acceleration and no jerk |
| C05-T10 | Some fixtures ask for numbers that are not C05 outputs (C05-F3 least curvature, F6 equal strokes, F11 pointed angle, F16 radius on the rise, F20 drop test, F23 sweep), and C05-F38 holds no model output at all | The model test finds them from the owners' public answers; for F38 it can only check that the two recorded counts differ by one |
| C05-T11 | The searches need C03's pressure peaks and least travel rate without a full run per value | C03's model now exports `pressurePeaks`, `leastTravelRate` and `leastPitchCurveRadius`; its results are unchanged and its tests pass |
| C05-T12 | The manifest (master S5) requires `estimatedMinutes` as a positive whole number, and a page prints the figure. 1.1 gave no study time; master L1 asks the Introduction for an estimated effort | `topic.ts` and 1.1 carry 45 minutes `[New]`, a labelled planning estimate that has not been measured. This provisionally reverses the earlier position that no figure is recorded before a student test; master U2's rule against an invented duration concerns the approved duration in the title bar. For the owner to confirm or replace |
| C05-T13 | The lab needs three numbers that no output gave: the offset at which both strokes reach the same angle, the return angle at which the cam comes to a point, and the tightest pitch radius on one stroke | Model entries added with fixture tests: `equalStrokesOffset` (C05-F6), `pointedStrokeAngle` (C05-F11) and the radius on each stroke of a law row (C05-F16), which C03’s model now exports as `leastPitchCurveRadiusOn`. No earlier output changed |
| C05-T14 | 3.6 gives no answer margin for m/s, m/s³ or seconds | Provisional: 1 percent plus 0.002 m/s, 1 m/s³ and 0.0002 s. For the owner to confirm or replace |
| C05-T15 | 3.5 asks C05-P107 as "choose all that apply"; the shared question card holds one choice per box | Provisional: one box per law, "no step" or "a step or a jump", each with the reply 3.5 gives for that law |
| C05-T16 | Lesson form left open by 3.2 to 3.5 | Provisional, as the gear topic G01: six sections; one quick check per concept and none on the limits card; five worked and five practice problems shown in pairs; hints open one at a time under each card |
| C05-T17 | Section 4 asks for the part of the plot over the line drawn thicker | The shared plot has one line width: that part is dashed and named "Over the line" in the legend |
| C05-T18 | An undercut stretch can be shorter than a millimetre (0.36 mm on the 30° return) and cannot then be seen dotted | It is dotted and also ringed, with "ringed: cannot be cut" in the corner of the drawing |
| C05-T19 | Activity 3 changes one law; 2.7 puts each law on both strokes in the law table | The Experiment changes the law of the rise only, so that the acceleration plot stays within ±20 m/s²; the table under More compares the laws on the rise |
| C05-T20 | 3.3 moves one variable at a time but does not say where the slider goes after "Find the least" | It goes to the whole-unit answer, kept within the slider's range; the refined value is in the sentence |
| C05-T21 | Section 4 asks for drawn progress marks, export, saved notes, the hidden effective values in More and a control to step through the sweep tables | Built (revision 0.4): an activity whose action has been done is marked “explored” while the page is open; the values in use, with what “Find the least” tries, are listed under More; two buttons step the cam through the rows of the sweep table. Not built: export (JSON, CSV, printable record) and saved learner notes, which need the shared and application work of master E1, left for the qualification stage |
| C05-T22 | 3.1 gives the Overview's question but no wording for the guess; a guess that asked which stroke is pushed harder was answered by the text beside it | The guess asks what the learner would change first |
| C05-T23 | 3.3 words activity 1 for the design brief, where the return is over; "Change the cam" can make the rise the worse stroke, or bring the cam within the limit | The instruction and the observation name the stroke from the model. A cam already within the limit, or one that must grow to avoid undercutting, gets the model's own search sentence. The rule searched for is named before the result (T8) |
| C05-T24 | Section 4 draws the acceleration of the chosen law; a whole turn also shows the simple-harmonic return, whose steps are larger than the rise being compared | The plot covers the rise and the wait at the top, and states C02's peak for the rise |
| C05-T25 | Specified but not built: jerk plots under More of activity 3 (3.3); the strokes named on the pressure plot; the return's peak marked in the Overview figure (3.1); assessment one question at a time (3.5); each problem opening its own case in the lab (3.4, 3.5) | Built (revision 0.4): the jerk of the rise is plotted under More of activity 3, over the same stretch as the acceleration; the four strokes and their angle ranges are written under the pressure plot, the one at the cursor marked (the shared plot has one row of axis labels); the Overview figure marks the return’s largest angle. A worked example links to its cam at once, a practice problem after a right answer or once its solution is open, and a question after a right answer, because the lab shows what is asked (R28). C05-P004 and C05-P108 give a motion without a cam, C05-P107 is about laws in words, and the lab of this topic draws sliding followers, so C05-P007 has no link either. Not built: the assessment one question at a time, which belongs to the shared Assessment page |
| C05-T26 | A yes-or-no guess under activity 2 was not in this file or the manuscript and was never answered | Removed |
| C05-T27 | Working lines of the solved problems that combine figures already shown (the tip radius r, s + s″, the dwell left, the quadratic's coefficient) | Arithmetic in `content.ts`; `tests/content.test.ts` compares the printed numbers with the fixtures. The check accepts a number that any fixture or given size holds, not only the one that belongs to the line |
| C05-T28 | Some words and figures are typed, not computed: "0.100 s", and conclusions such as "the rise is over", "Not undercut", "The 80° return meets the limit" | True for the given cases; no test ties the words to the values |
| C05-T29 | The run adapter records model version "0.1.0" where the model states "0.1.0-draft", and `camRun` is used only by its test | Kept: the adapter records what 2.7 names for the snapshot |
| C05-T30 | Rb, Rr and Rp are written without subscripts: Unicode has no subscript b, and the shared pages have no markup for one | Kept plain throughout; for the owner's list |
| C05-T31 | The done rules of activities 2 and 3 (`done.undercut`, `done.laws`) are not called by a screen, which records no progress (T21) | Both are called by the screens since revision 0.4, with `done.change`, to mark an activity as explored |
| C05-T32 | The sections on the run record gave the solver configuration as empty, while the run adapter records the method name and the versions of C02, C03 and C04 (ruling R35) | Kept: the adapter's snapshot check takes exactly what it records and refuses the empty record, any other key and any other value, so a recorded run replays; a test now holds it, and the sections say what is recorded. The model's own `solve` takes parameters, not a snapshot |
| C05-T33 | Two questions give a cam outside the ranges the controls offer (C05-P101 and C05-P105 have a base circle of 12 mm; the flat-faced cams have no roller), so their cam could not be shown as given | A value the cam on the page already has is kept, in “Change the cam” and on the sliders; any other value is checked against the stated range as before. A cam given with a flat face offers neither the roller nor a search (C05-T7) |
| C05-T34 | The longer-stroke change always moved the return slider, also where the rise pushes harder, so “Find the least” put the rise’s answer on the return | Found while the problems’ cams were opened (C05-P003 and C05-P101): the slider is named and applied to the stroke with the larger pressure angle, as the search of 2.4 is (revision 0.4) |

## 6. Findings

Found while writing this file. None changes a number of C01 to C04; none of them is edited (brief).

| ID | Against | Finding | Disposition here |
|---|---|---|---|
| C05-R1 | Starter section 5 hand-check ("circular pitch radius 40 mm, inward roller offset 5 mm gives 35 mm, κ = 25 m⁻¹"); plan H-02 | 35 mm is right for the cam. 25 m⁻¹ is the curvature of the 40 mm **pitch** circle; the 35 mm cam circle has 28.571429 m⁻¹ (c05 L4 to L7; ch04 L8, L9) | C05-F0 states that the check's κ belongs to the pitch circle and records both values |
| C05-R2 | Plan CM1 ("C05: curvature of a pitch curve") against C03 SSOT C03-R2 (C03 shows none) and C04 SSOT C04-R3 (C04 exports its own) | C05 needs both curves' radii and may re-derive neither | Settled in the family drafts at revision 0.3: C03 and C04 each export `pitchCurveRadius` and `leastPitchCurveRadius`; C05 owns curvature as a taught quantity and design rule (2.5). A chapter SSOT may still change it |
| C05-R3 | Plan 6.5 heading 8, C05-P1 ("cycloidal rise of 25 mm in 100°") and the chapter script (rise 100°, dwell 260°) | A rise with no return is not a C02 program (C02 SSOT 2.6: the return is 10° to 340°) | Completed as rise 100° CYC, dwell 40°, return 120° CYC, dwell 100°; the rise's values are unchanged and match ch04 L354, L355; the return (26.4°) does not set the limit (C05-F18) |
| C05-R4 | Plan 6.5 heading 6 laws table and ch04 L349 ("uniform acceleration … 32.64 mm") | The smallest convex pitch radius for uniform acceleration lies just before the inner join of the return, 32.606 mm; the chapter's search stops short of the join (32.630 mm at 224.9°) | C05-F16 uses 32.606 mm (A and B1 agree to 3.3e-8 relative); the chapter script's search should include one-sided values at inner joins |
| C05-R5 | Plan 6.5 heading 5 (30° for a sliding follower, `[Memory]`), FC-4, CD-10 | No figure is proposed for a swinging follower | The limit is an input; 30° is the sliding default labelled as a guide figure; swinging cases state their limit (C05-P007) |
| C05-R6 | Plan CM2 (grid plus golden-section search) | C05's searches look for where a rule changes from failing to passing, a root, not an extreme; and they are only safe where the searched quantity is monotone | 2.4: grid, monotonicity check, bisection, four states; the swinging base circle is not monotone (c05 L143) and is refused |
| C05-R7 | Plan LO2 ("find the smallest base circle") and the nose formula | The nose formula gives the tightest bend only where s″ steps at the tip (SHM, uniform acceleration); with a cycloidal return s″ is zero there and the tightest bend is elsewhere (C05-P006: 150.3°) | Taught with its condition (C05-C3, misconception g); the search of 2.4 is the general method |
| C05-R8 | Plan 6.5 heading 7, activity 1 ("A base circle of 33 mm brings the return down to 30.0°") | 33 mm is the least whole millimetre; the value that gives exactly 30.0° is 32.92 mm, and 33 mm gives slightly less | Observation sentences are templates filled from the model (3.3) |
| C05-R9 | Plan 6.5 heading 6 ("largest finite jerk: none" for uniform acceleration) and ch04 L349 ("0.00") | Its jerk is zero between the joins and not finite at them; neither "none" nor "0.00" says that | C05-P009 and C05-C6 say it in words (CC7) |
| C05-R10 | Plan 6.5 heading 9, LO2 blueprint ("decide from a table of s and s″") | A table at stations can miss the least s + s″: in a first draft of C05-P104 with a cycloidal return the least value fell between the table's rows, so the table gave the wrong answer (that draft's numbers are not in the committed output) | C05-P104 uses simple harmonic motion, whose least s + s″ is at the start of the return, a table row (C05-F28) |
| C05-R11 | Master L2 (worked and practice per method) | The flat-face rule has a worked case (C05-P002 step 5) and an assessment item, but no practice problem | Practice problem C05-P010 added at revision 0.3 |
| C05-R12 | Starter section 2 ("signed curvature κ = (x′y″ − y′x″)/…"; "signed offset side") | The pitch curve is traced clockwise, so the starter's formula is negative where the pitch curve is convex; the roller is offset to the inside | Convex positive throughout (2.2); the cam's curvature κ/(1 − Rrκ) |
| C05-R13 | Plan 6.5 heading 6, "another law on the return: uniform velocity gives 25.5°", against C03 SSOT 2.6 and C04 SSOT 2.6 (`unsupported` with a roller or flat face) | The plan's figure comes from a pitch curve with corners, which the owners refuse | Uniform velocity is not offered with a roller or flat face in C05 (3.3, C05-F8) |

## 7. Working decisions awaiting the owner

The owner's direction of 22 December 2026 is to proceed on the plan's recommendations and ratify afterwards. Each decision below is used as recommended; reversing one is a local edit at the places named.

| Decision | Recommendation used | Where this file relies on it | If reversed |
|---|---|---|---|
| CD-1 (Cams is Chapter 4) | Yes | Paths and "ch04 Lnn" citations | Rename the paths |
| CD-2 (Chapter 1 rules X1 to X10, V1 to V8 apply) | Yes | 3.3, 4 | Replace with master L1/L2 modes |
| CD-3 (one convention) | Yes | Every signed value consumed | Mirror; sizes unchanged |
| CD-4 (200 rev/min) | Yes | C05-P009 rates | Rates scale with the speed; C05-P004 states its own speed |
| **CD-5** (the design brief as C05's preset) | Yes | 2.6 default; 3.1 to 3.3; C05-P001, C05-P002, C05-P008; most fixtures | Replace the preset; re-run blocks 2 and 3 |
| **CD-7** (the 3-4-5 polynomial in scope, owned by C02) | Yes | C05-C6, C05-P004, C05-P009, C05-F8, C05-F16 | Drop the P345 rows |
| CD-8 (no Plant visit) | Not now | 4 | Add a station |
| CD-9 (displacement diagram on entry) | **Not followed in C05**: the pressure-angle plot takes its place on entry; the displacement diagram is in More | 3.3, 4 | Show it on entry as a third panel, at the cost of the clutter budget |
| **CD-10** (limit line in C05 only, labelled as a guide figure, after FC-4) | Yes, labelled "guide figure" pending FC-4 | 3.3, 4, C05-C1 | Remove the line; the limit stays in the problem text |
| **Curvature ownership** (not a plan decision) | Each pitch curve's owner exports its radius; C05 consumes it (2.5, C05-R2, C05-Q1) | 2.2, 2.5, 2.7, 2.10 | Owners export derivatives and C05 computes curvature |
| **Search policy** (not a plan decision) | 2.4 (C05-R6) | 2.4, 2.8, 2.9, fixtures C05-F5, C05-F9, C05-F19, C05-F21, C05-F29, C05-F34 | Edit 2.4; re-run block 2 to 8 |
| Chapter rules CC1 to CC8, CF1 to CF3, CP2, CP4, CP5, CP7, CM1, CM3, CM4, CV1 | Adopted as proposed, except CM2 (C05-R6) and CG1 (no construction, 3.7) | 2, 3, 4 | Edit the clause that cites the rule |
| Model scope of this file: the keys and codes of 2.6; uniform velocity not offered with a roller (C05-R13); the answer rule of 3.6 | Proposed here | 2.6, 2.8, 3.6 | Edit those rows; re-run block 8 |

Not relied on: CD-6 (C01 only), CD-11 (recording starter checks: this rewrite records C05's as C05-F0 under the brief).

Faculty items: FC-1 (names: pressure angle, undercutting, pointed cam, radius of curvature), FC-3 (laws in the syllabus), FC-4 (the limit figure, and none for a swinging follower), FC-5 (problems against the notes), FC-6 (preset dimensions), FC-7 (answer rule), FC-8 (whether C05, tagged E, is in the syllabus, and whether curvature is taught by formula or only by its effect), FC-9 (contact assumed), FC-10 (every `[Memory]` statement and draft sentence).

## 8. Implementation and readiness

Later approved T2 files only, in this directory: `topic.ts`, `lesson.ts`, `model.ts` (`c05-cam-design`, consuming C02, C03 and C04 through their candidate APIs), `Lab.tsx`, original assets, `tests/` with a reference JSON regenerated from `reference/c05_reference.py` and `chapters/CH04-cams/reference/ch04_reference.py`. No shared contract changes and no new dependency.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft for scope review; no independent reviewer has read it |
| Source/rights and faculty content review | BLOCKED | T0 BLOCKED (1.5); FC items of section 7 |
| Upstream | BLOCKED | C02, C03 and C04 are drafts with no model; C05 is last in the family (master Q3) |
| Scientific and content tests | BLOCKED | Unit tests of the model, run adapter, view, content and screens, and Chromium specs on a local preview build (draft, preview only). Nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Draft screens run in Chromium only, on a local preview build (24 December 2026). No other browser, no screen reader check, no usability or faculty review |
| Performance/security/export | BLOCKED | Not executed. A search makes up to 196 owner runs; its time is to be measured at T2 |
| Candidate approval and release smoke | BLOCKED | Not deployed; the draft manifest is in no build |

Executed for this file `[Run]`, 22 December 2026, Windows 11, Python 3.11.9: `py -3.11 -B c05_reference.py > c05_reference_output.txt` in `reference/`, exit code 0, about 30 s; a second run gave a byte-identical file (line-feed endings); 257 of 258 cited chapter values print the same digits and the one difference is explained (c05 L234, L235); every slip of 3.5 lies outside its answer rule (c05 L185). The chapter output was read, not re-run. Not run: `npm ci`, `npm test`, any build, any browser test, any GitHub Action.

**Phase B** (`docs/PARALLEL_AUTHORING.md`): the lesson manuscript `draft/content.md` and the data `draft/fixtures.json` (made by `reference/make_fixtures.py`) were drafted on 24 December 2026 on the owner's instruction "resume the task and finish fully", given after being told that Phase B waited on acceptance of the specifications. That instruction is not an item-by-item scope review, a source check or a faculty approval: T0 and every gate above stay BLOCKED.

Executed for revision 0.3 `[Run]`, 24 December 2026, `py -3.11 -B`: the reference run keeps lines 1 to 235 byte-identical and adds block 12 (L236 to L244); of the manuscript's 87 numeric answers and 26 numeric slips all answers and 25 slips are printed in the reference outputs (the other is the rounding slip "29 mm" of C05-P003); 39 of 40 fixtures have every expected number on their cited lines (C05-F33 is a table of status codes, each checked against the printed lines); `make_fixtures.py` run twice gives identical files. Not run: any application test or build.

**Runtime draft, wave 1** `[Run]`, 24 December 2026: on the owner's instruction of that day, read as scope approval for a draft-labelled, preview-only build, the model `model.ts` (which queries the models of C02, C03 and C04), a draft manifest `topic.ts`, an empty `Lab.tsx` and `tests/model.test.ts` were written. It approves no content, source or right: the topic stays `draft` and T0 stays BLOCKED.

**Runtime draft, wave 2 stage A** `[Run]`, 24 December 2026: `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their unit tests were written from the manuscript, with every learner number taken from the models and compared with `draft/fixtures.json`. No screen is built (`Lab.tsx` is empty), no browser test was run and no faculty review has taken place: the topic stays `draft`, T0 and every gate above stay BLOCKED.

**Runtime draft, wave 2 stage B** `[Run]`, 24 December 2026: the six screens (`Lab.tsx`, `TryDesign.tsx`, `Rig.tsx`, `PressurePlot.tsx`, `Figures.tsx`) with `tests/rig.test.tsx` and `tests/e2e` were built. The browser tests ran in Chromium on a local preview build that admitted the topic and C01 to C04 in the working copy only; the committed admission list is unchanged. The topic stays `draft`, and T0 and every gate stay BLOCKED.

**Audit repairs** `[Run]`, 28 December 2026: after an internal check of the built lesson, the changes of 5.5 C05-T22 to C05-T31 were made; marked answers and stated results come from the models. The topic stays `draft`, T0 and every gate stay BLOCKED.

**Runtime draft, wave 3** `[Run]`, 29 December 2026: the parts named in 5.5 as built in revision 0.4 were added to the screens, with tests in `tests/view.test.ts`, `tests/rig.test.tsx` and `tests/e2e`. Unit tests, lint, type check, the generator in both modes, and the topic’s browser tests and the two sweeps in Chromium on a local preview build were run. The topic stays `draft`; nothing is approved.

**Load time** `[Run]`, 29 December 2026 (revision 0.7): nothing is worked out when the lesson loads. Each written problem is worked out when its page first shows it, the Concepts text when first read and each drawing when first drawn. The model has a second entry point, `judge`: `solve` without the law comparison, the sweep, the search and the costs, used where only the judgement is printed. A test holds it equal to `solve` in all that it returns. Chromium, a local preview build, the median of three fresh loads, time until the page’s content shows, at normal speed and with the processor slowed 4x. The Experiment: 2.64 s and 16.89 s before, 0.41 s and 0.76 s after. The least-size searches still take time where their answers are printed: at 4x the Concepts page takes 6.7 s, Solved 10.6 s and Assessment 2.1 s (at normal speed 1.4 s, 2.2 s and 0.5 s). The written problems, replies, lesson texts, captions and card names were compared as text before and after and are identical; no search was made coarser.

**Audit repairs, wave 3** `[Run]`, 30 December 2026 (revision 0.8): a step, slider or choice that asks for a cam the motion model refuses now leaves the cam on the page and gives the model’s reason (before, the view threw while drawing); the step through the table passes over rows that cannot be drawn. In a problem’s case the heading stops naming the card once the cam differs from it. The stroke that a longer stroke angle acts on is read from the model (`strokeActedOn`, the rule its search already used; no output is new or changed), and “Find the least” names the side of its follower-line search. The raised test limit is 30 s in place of 120 s, with its reason.

**Waiting for a search** `[Run]`, 30 December 2026 (revision 0.9): Concepts, Solved problems and Assessment are drawn before their least-size searches run. A card or concept that prints a searched value shows its statement and “Working this out…”; the page announces this once, politely, and again when every value is in. The searches run one at a time, each after the page has been painted, in the order the page shows them. Check, Show the first step and Show the answers on a card still waiting are kept and carried out when it is complete, its searches next; nothing is marked or shown as an answer before then, and typed answers stay. A card that searched keeps the line’s space afterwards, so that nothing moves under a finger. The shared pages are used as they are (`Searching.tsx`). No search was made coarser, and the words and values are unchanged. Chromium, a local preview build, median of three fresh loads, at normal speed and with the processor slowed 4x (before and after timed the same way; at 4x the figures vary by a few seconds between runs, and an earlier timing of the pages before gave 5.6, 8.8 and 2.1 s):

| Page | Painted, and last value in, before | Page painted after | Last value in after |
|---|---|---|---|
| Concepts | 1.07 s and 6.68 s | 0.38 s and 1.01 s | 1.28 s and 5.73 s |
| Solved problems | 1.68 s and 12.14 s | 0.37 s and 1.23 s | 1.72 s and 9.34 s |
| Assessment | 0.38 s and 1.85 s | 0.38 s and 0.76 s | 0.61 s and 1.97 s |

Each search still holds the browser while it runs: the longest hold after the first paint was 0.25 s at normal speed and 1.4 to 2.0 s at 4x, a base-circle search. Ending that would take a search that can pause or a background worker; neither is built. On Concepts the text below a concept moves down when its drawing and question arrive.

**Change log.** Revision 0.3 (24 December 2026): curvature outputs as C03 and C04 export them (2.5); practice problem C05-P010 and fixture C05-F39; 5.5 added; Phase B manuscript and data drafted. Revision 0.1-authoring: starter. Revision 0.2 (22 December 2026): rewritten to the topic template from the chapter plan draft 1.0, section 6.5, and the C02, C03 and C04 SSOTs revision 0.2, with C04 as the pattern. Replaced: sections 1 to 6 of the starter. Kept: the title and scope of `TOPICS.md`, prerequisites C02, C03 and C04, the `2d-only` proposal, the ownership "own design evaluation; consume profile/law" (2.10), the core "signed curvature; offset regularity and pressure-angle peaks" (2.2, 2.3), the critical boundaries (signed offset side as the convex-positive sign, C05-R12; refined extrema with no smoothing, 2.4 and C05-R4), the driving task as LO1, the starter's hand-check as C05-F0, the stable ID patterns. New: four objectives; the design model, its searches and states; the curvature-ownership proposal; three activities; nine solved problems and eight assessment items with their slips; 39 fixtures; 13 findings; `reference/c05_reference.py` and its output. Repairs after an independent audit of the manuscript (24 December 2026, still revision 0.3): C05-P009 gives the tightest pitch radius on the rise alone (the values it showed before belong to the whole chapter cam and sit on the return); items restated with their givens; the nose formula's condition in the recap; a block of output added at the end of the reference run (c05 L245 to L250, earlier lines unchanged); `draft/fixtures.json` moved to the key names shared by C01 to C05. Runtime draft wave 1 (24 December 2026): the reference corrected (C05-T1 to C05-T4), 2.3, 3.4 and 5.1 updated, and C05-T1 to C05-T12 recorded. Run record (28 December 2026): the sections say what a recorded run holds (C05-T32); a round-trip test added. No number changed. Revision 0.4 (29 December 2026): built the parts of sections 3 and 4 that revision 0.3 recorded as not built (5.5: C05-T21 except export and notes, T25 except the one-question assessment, T31); recorded and settled C05-T33 and T34. No model, fixture or manuscript value changed. Revision 0.5 (29 December 2026): a press on the cam drawing of the Experiment no longer starts a text selection, which in WebKit could stop a later drag; a browser test drags the cam four times in a row. No model, fixture or manuscript value changed. Revision 0.6 (29 December 2026): a drag on the cam drawing is measured from inside its border (the drawing's own screen matrix), so the cam turns by the angle the pointer sweeps about O; a browser test checks that angle from whole-pixel positions. No model, fixture or manuscript value changed.
