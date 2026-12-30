# D11 — Governors

Revision 0.6 | 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 1.0; Phase B: the lesson manuscript `draft/content.md` and the fixture data `draft/fixtures.json`, drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556` (local branch `claude/dynamics-d07-d12-plan-254d22`, which is `integration/wave1-2026-12-22` at `a94e728` plus the D07–D12 plan); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D11. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (YN, YC, YS, YQ, YP, YX, YM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_d07_d12_reference_output.txt`) or by the topic-local script `reference/d11_reference.py` (output cited as **d11:L*n***, line *n* of `reference/d11_reference_output.txt`). Neither shares code with the application or with the other. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FY-8, FY-9). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

**Value of g.** Every model and every case uses g = 9.80665 m/s² (plan YS4, working decision YD-4). The one exception is the starter's hand-check, fixture D11-F0, which states g = 9.81 m/s² as its given: with 9.81 it is correct (6.26418 rad/s, 59.819 rev/min); with 9.80665 the same height gives 6.263114 rad/s and 59.8083 rev/min (ch:L479 to L481; d11:L185, L186).

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D11 Governors; family Dynamics and vibrations, D subgroup (master A3). Chapter number and name wait on YD-1; no display number is used here |
| Prerequisites | M01 and F01 (as in the starter). Both are **learning** prerequisites. From M01: links, revolute pairs (the arms pinned to the spindle, the balls and the sleeve), the sliding pair (the sleeve on the spindle) and the idea that this linkage has one degree of freedom, so the ball radius fixes every other position. From F01: the friction law at a dry contact and its direction rule FR1 ("friction acts on a body against the way it slips, or is about to slip"), applied in words to the sleeve on the spindle (plan YM6). D11 imports **no** M01 or F01 model API; the friction at the sleeve is a given force, not μ N (finding 5.5-F4) |
| Required prior skills (not edges) | Circular motion: a body going round at ω on radius r needs a pull of m ω² r toward the centre; resolving a force; moments about a point; ω in rad/s and rev/min; a linear spring, S = S₀ + k x |
| Model ownership | D11 owns models `d11-governor` and `d11-sleeve-response` and the helper `d11-hartnell-design` (2.10). It consumes no other topic's model. No consumer is proposed; no API is frozen |
| Duration | 50 minutes estimated `[New]` (chapter plan section 6), to be replaced by a measured figure |
| Difficulty | advanced |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (D11-C1 to D11-C8); Experiment activities D11-A001 to D11-A003; worked and practice problems D11-P001 to D11-P008; assessment items D11-P101 to D11-P108; figures D11-FIG1 to D11-FIG6; fixtures D11-F0 to D11-F36 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the equilibrium speed of a Watt and a Porter governor at a given ball radius, and the range and sensitiveness over its travel | C2, C3, C4 | D11-A001 | P001 (worked); P004 (practice) | P101, P102 | F0 to F4, F9, F19, F22, F25, F26 |
| LO2 | Find the speeds at which sleeve friction lets the sleeve start to rise and to fall at a given radius, and the dead band between them | C5 | D11-A002 | P002 (worked); P005 (practice) | P103, P104 | F5 to F10, F20, F23, F27, F28 |
| LO3 | Find the spring forces and stiffness that make a Hartnell governor run at two stated speeds at two radii, and say whether a given spring setting is stable, isochronous or unstable | C6, C7 | D11-A003 | P003 (worked); P006 (practice) | P105, P106 | F11 to F18, F21, F24, F29 to F33 |
| LO4 | Say how a governor differs from a flywheel, and choose the right one for a described speed problem | C1, C8 | (Overview question; A001 More) | P007 (worked); P008 (practice) | P107, P108 | none (reasoning only; 5.5-F22) |

Excluded content, and why (all pending YD-8 and FY-8): the Proell governor (named in the catalogue row), Porter governors with unequal arms or pivots off the spindle axis, the Hartung, Wilson-Hartnell and Pickering governors, inertia governors; the mass of the arms and the balls' weight in the Hartnell governor (2.7 gives its size); the motion of a governor and an engine together (hunting is described, not modelled); the effort and the power of a governor as computed quantities (they are named in C8 only); the engine's torque curve (A001's throttle is illustrative). They are excluded because the chapter plan (YD-8, YE6, YX1) places them outside D11's first release; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A small generator set must keep its speed when the lights in a hostel are switched off. If the engine speeds up, the lamps flicker and clocks run fast." (chapter plan 6.5 heading 1; FY-14) |
| Driving question | "The load drops and the engine speeds up. What brings the speed back?" (chapter plan section 1) |
| Weak-learner scaffolds | One drawing of the governor (a front view, the spindle upright) used throughout, with r and h always labelled; "the arms pull the balls in" said before any formula; the speed-against-radius curve drawn point by point as the learner acts (YN5); one sentence after each action; the three spring settings met in the Experiment before the words stable, isochronous and unstable; units always written, rev/min with rad/s beside it; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision YD-7) |
| Transfer goal | The same balance, "the arms must pull each ball in with m ω² r", for any centrifugal device: a centrifugal clutch whose shoes fly out (no topic in this catalogue covers it; F04 is plate and cone clutches only), a speed switch, a spring-loaded governor of another shape. P003 and P006 carry it to spring design |

Likely misconceptions `[Memory]` (chapter plan 6.5 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | A governor smooths the speed within each engine cycle | C1, P007, P107 |
| M-b | A heavier sleeve makes the governor run slower (it runs faster) | C3, A001 More (the Watt curve), P001 step 5 |
| M-c | Isochronous is best (it cannot hold one position: it hunts) | C7, A003, P106 |
| M-d | Friction only slows the governor (it makes a band both ways) | C5, A002, P103 feedback |
| M-e | The balls fly out because something pushes them outward | C2, A001 sentence, P101 hint |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (chapter plan 0.3, FY-1). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation, definitions (in particular of sensitiveness and of the dead band) or answers, rows are added to 5.4 and the numbers are re-run through `reference/d11_reference.py`.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Two models and one helper, all owned by D11, version 0.1.0 (draft), no dependencies. `d11-governor` (swept over the ball radius r): a Watt, Porter or Hartnell governor over its travel; returns, at each r, the equilibrium speed and, with sleeve friction, the speeds at which the sleeve starts to rise and to fall, and for the run the range, sensitiveness, stability class and sleeve lift. `d11-sleeve-response` (static): the same governor at a present radius and a new speed; returns where the sleeve goes and why (2.6 rule (12)). `d11-hartnell-design` (static helper): the spring forces and stiffness for two stated (radius, speed) points. **Exact for the stated model** (YX1, 2.7), except A001's throttle link, which is **illustrative** |
| Geometry | Frame `D11-governor-rz-v1` (2.2). Figures D11-FIG1 to FIG6 |
| Assumptions | `Idealised` (YX1): arms massless and rigid; balls are point masses; pins frictionless; Watt and Porter arms of one length L with both pivots on the spindle axis; Hartnell bell cranks with the ball arm upright and the sleeve arm level when the balls are at the fulcrum radius, the ball's weight neglected; friction at the sleeve a constant force F against the sleeve's motion or impending motion; the spindle turns steadily; equilibrium only (no motion of the balls or the engine) |
| Inputs | Tables 2.3, 2.4, 2.5 |
| Equations | Derivation 2.6; outputs 2.8 |
| Outputs | Table 2.8, with per-quantity validity |
| Method | Closed form only. `solve` evaluates the run's outputs once; `query(r)` evaluates the closed form at r; the sleeve response and the design helper are closed forms. No iteration or root search runs in the application; work per call is constant and bounded |
| Boundary | 2.9: isochronous and unstable spring settings are valid runs with named classes and states; the stops at the ends of the travel are named states; a radius the arms cannot reach is `infeasible`; a design that needs a pulling spring or a negative stiffness is `infeasible`; friction too large to let the sleeve fall makes that speed `infeasible`, not zero |
| Sampling | 2.11: query coordinate r over the travel, ends included; export grid 50 equal intervals |
| Verification | Independent references `ch06_d07_d12_reference.py` and `reference/d11_reference.py` (routes A closed form, B force or moment balance with explicit vectors, V virtual work with complex-step derivatives, S bisection on the balance; 5.2). Fixtures 5.1 |

### 2.2 Frame and conventions (master S1)

| Item | Convention `D11-governor-rz-v1` (chapter plan YC5, made complete here) |
|---|---|
| Axes | The plane of the arms, which turns with the spindle. r: horizontal, from the spindle axis out to the right-hand ball; z: up, along the spindle. The left-hand ball is the mirror image (r → −r in the drawing) and is never computed separately |
| Origin | On the spindle axis: at the upper arm pivot (Watt, Porter); at the height of the bell-crank fulcrums (Hartnell) |
| Turning | The spindle and the arms turn about +z at ω ≥ 0 (a size; the direction of turning does not change any result). The model works in the turning plane and writes Newton's second law for each ball as "the forces on it add up to m ω² r toward the axis"; no outward force is used |
| Positions | Watt and Porter: ball at (r, −h), h = √(L² − r²) the height of the upper pivot above the balls; Porter sleeve at (0, −2h). Hartnell: crank turn ψ, positive when the balls move out; ball at r = r_f + a sin ψ; sleeve end of the crank rises by b sin ψ |
| Sleeve lift | y, positive upward, measured from the sleeve's lowest working position (the balls at r_low) (YC5): Porter y = 2 (h(r_low) − h(r)); Hartnell y = (b/a)(r − r_low) |
| Friction sign | F_s = +F for a sleeve rising or about to rise, −F for one falling or about to fall (F01 rule FR1, plan YM6) |
| Reference pose | Balls at r_low, sleeve on its lower stop |
| Units | m, kg, s, rad/s, N, N/m (display: mm for lengths, rev/min with rad/s beside it, N, N/m) |
| 2D display mapping | Front view: screen right = +r, screen up = +z, the spindle vertical in the middle; both balls drawn, the right one at the model's r. Graph: speed in rev/min up, ball radius in mm across, fixed axes per activity. Screen y inversion only in the renderer (master S1) |

### 2.3 Inputs of `d11-governor`

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive `[New]` | Watt | Porter | Hartnell | Default (preset) |
|---|---|---|---|---|---|---|---|---|
| `governorType` | — | `watt`, `porter` or `hartnell` | — | the three values | ● | ● | ● | `porter` (A001, A002); `hartnell` (A003) |
| `ballMassKg` | m | mass of one ball | kg | 0.05 ≤ m ≤ 50 | ● | ● | ● | 1.5; 2.0 |
| `sleeveMassKg` | m_s | mass of the sleeve and what it carries | kg | 0 ≤ m_s ≤ 500 | — | ● | ● | 12; 5 |
| `armLengthM` | L | length of each arm | m (mm) | 0.05 ≤ L ≤ 1 | ● | ● | — | 0.250 |
| `ballArmM`, `sleeveArmM` | a, b | the bell crank's two arms | m (mm) | 0.01 ≤ a, b ≤ 0.5 | — | — | ● | 0.120, 0.080 |
| `fulcrumRadiusM` | r_f | the fulcrum's distance from the axis | m (mm) | 0.01 ≤ r_f ≤ 0.5 | — | — | ● | 0.120 |
| `springStiffnessNPerM` | k | the spring's stiffness | N/m | 0 ≤ k ≤ 1 000 000 | — | — | ● | 20 000 |
| `springForceLowN` | S₁ | spring force on the sleeve with the balls at r_low (the "preload" of A003) | N | 0 ≤ S₁ ≤ 100 000 | — | — | ● | 1000 |
| `radiusLowM`, `radiusHighM` | r_low, r_high | the travel: the balls' radius at the lower and the upper stop | m (mm) | 0.005 ≤ r_low < r_high ≤ 1 | ● | ● | ● | 0.150, 0.200; 0.100, 0.140 |
| `sleeveFrictionN` | F | friction force at the sleeve, as a size | N | 0 ≤ F ≤ 2000 | — | ● | ● | 0 (A001), 20 (A002), 0 (A003) |

● required; — must be absent (an extra key is `invalid-input`). **Cross-field constraints:** Watt and Porter: r_high < L, otherwise `infeasible` (2.9). Hartnell: |r − r_f| < a for every r of the travel, otherwise `infeasible`. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Standard gravity g = 9.80665 m/s² is a fixed constant of model version 0.1.0 (YS4, YD-4), recorded in the export assumptions, not an input. The classification band is 1 × 10⁻⁹ (m_s g + S₁ + F) N on C ± F (2.6 (8)): a setting inside it is `isochronous`.

### 2.4 Inputs of `d11-sleeve-response`

Every key of 2.3 for the same governor, and:

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive `[New]` | Default (A002 start) |
|---|---|---|---|---|---|
| `currentRadiusM` | r₀ | the balls' radius before the speed changes | m (mm) | r_low ≤ r₀ ≤ r_high | 0.175 |
| `speedRadPerS` | ω | the new steady spindle speed, as a size | rad/s (rev/min) | 0 ≤ ω ≤ 200 (1910 rev/min) | 22.2005880853679 (212 rev/min, 212 × π/30) |

### 2.5 Inputs of `d11-hartnell-design` (static helper)

| Key | Symbol | Meaning | SI unit | Allowed range `[New]` |
|---|---|---|---|---|
| `ballMassKg`, `sleeveMassKg`, `ballArmM`, `sleeveArmM` | m, m_s, a, b | as 2.3 | kg, m | as 2.3 |
| `radiusLowM`, `speedLowRadPerS` | r₁, ω₁ | the first stated point | m, rad/s | 0.005 ≤ r₁ ≤ 1; 0 < ω₁ ≤ 200 |
| `radiusHighM`, `speedHighRadPerS` | r₂, ω₂ | the second stated point | m, rad/s | r₁ < r₂ ≤ 1; 0 < ω₂ ≤ 200 |

Output: S₁, S₂, k, the lift (b/a)(r₂ − r₁), the isochronous force S₁* for that stiffness and the class of the design (2.6 (9)).

### 2.6 Derivation `[Memory]` (SI, frame 2.2)

**(1) One degree of freedom.** Each governor is a linkage with one degree of freedom (M01): the ball radius r fixes the arms, the sleeve and the spring. Every result is a function of r and ω.

**(2) Each ball needs a pull toward the axis.** A ball of mass m going round at ω on radius r accelerates toward the axis at ω² r. The forces on it (its weight and the arms' pulls) must add up to m ω² r toward the axis. Nothing pushes the ball out (M-e). The size of the horizontal pull the arms give is the **controlling force**, F_c = m ω² r (in balance, ω the equilibrium speed).

**(3) Watt.** One arm of length L from the pivot on the axis to the ball, tension T along the arm. Horizontal: T r/L = m ω² r. Vertical: T h/L = m g. Dividing: **ω² = g/h** with h = √(L² − r²). The mass cancels: a Watt governor's speed depends on h alone.

**(4) Porter, equal arms, both pivots on the axis.** The lower arms (tension T₂) join each ball to the sleeve at (0, −2h). Sleeve, vertical: 2 T₂ h/L = m_s g + F_s. Ball, horizontal: (T₁ + T₂) r/L = m ω² r; vertical: T₁ h/L = m g + T₂ h/L. Eliminating T₁ and T₂:

  **ω² = (m g + m_s g + F_s)/(m h)**   (4)

With F_s = 0 the Porter speed is √((m + m_s)/m) times the Watt speed at the same h (3 for both plan cases, ch:L362; d11:L15, L100). Route V gives the same from virtual work in the upper arm's angle θ (r = L sin θ, ball at z = −L cos θ, sleeve at −2L cos θ): 2 m ω² r δr − 2 m g δz_b − (m_s g + F_s) δz_s = 0.

**(5) Hartnell, ball weight neglected.** Two bell cranks; the spring pushes the sleeve down with S, so each crank's sleeve end carries ½ (m_s g + S + F_s), vertically. With the crank turned by ψ, the ball's pull m ω² r acts at the height a cos ψ above the fulcrum and the sleeve load at the horizontal distance b cos ψ. Moments about the fulcrum: m ω² r a cos ψ = ½ (m_s g + S + F_s) b cos ψ, so

  **ω² = (m_s g + S + F_s) b/(2 a m r)**   (5)

for every ψ: cos ψ cancels. This is exact for the stated model; the neglected weight of the ball would add a moment m g a sin ψ (2.7).

**(6) The spring.** The sleeve rises (b/a)(r − r_low) and compresses the spring by as much: **S = S₁ + k (b/a)(r − r_low)**. The sleeve lift over the travel is (b/a)(r_high − r_low) (26.67 mm for the preset, ch:L379; d11:L64).

**(7) Range and sensitiveness.** N = 30 ω/π. Range ΔN = N(r_high) − N(r_low) (signed); mean N̄ = ½ (N(r_low) + N(r_high)); **sensitiveness** ΔN/N̄ (chapter plan YQ9: the smaller, the more sensitive; FY-8). Dead band at a radius: N_rise − N_fall, and its share of the mean ½ (N_rise + N_fall).

**(8) Stable, isochronous, unstable.** Putting (6) into (5):

  ω² = (b/(2 a m)) [ (C + F_s)/r + k b/a ],  C = m_s g + S₁ − k (b/a) r_low.

ω rises with r when C + F_s < 0 (**stable**), is the same at every r when C + F_s = 0 (**isochronous**), and falls as r grows when C + F_s > 0 (**unstable**). With no friction the isochronous spring setting is **S₁* = k (b/a) r_low − m_s g** (1284.3 N for the preset, ch:L375; d11:L63) and its one speed is **ω_iso² = k b²/(2 a² m)** (450.2 rev/min, d11:L79). A setting is stable when S₁ < S₁*. In the controlling-force picture, F_c = (b/(2a))(C + k (b/a) r): a straight line in r that meets the r axis to the right of the origin when stable, passes through the origin when isochronous and to the left when unstable. Watt and Porter governors as modelled here are always stable: h falls as r grows, so ω rises (slopes 39.4 to 108 rad/s per m on the preset, d11:L16).

**(9) Hartnell design.** Two stated points (r₁, ω₁), (r₂, ω₂) give, from (5), S_i = 2 a m ω_i² r_i/b − m_s g, and from (6) **k = (S₂ − S₁)/((b/a)(r₂ − r₁))**. The design is stable when S₁ < S₁* (that is, when ω₂ > ω₁ for r₂ > r₁), isochronous when ω₂ = ω₁, unstable otherwise.

**(10) Friction gives two speeds.** With F > 0, (4) and (5) give a speed at which the sleeve starts to rise (F_s = +F) and a lower one at which it starts to fall (F_s = −F). Between them friction holds the sleeve still. In ω² the band is symmetric about the frictionless value: ω_rise² − ω₀² = ω₀² − ω_fall² = F/(m h) (Porter) or F b/(2 a m r) (Hartnell); in rev/min it is not (d11:L28, L113). For the Porter governor, ω_rise/ω₀ = √(1 + F/((m + m_s) g)) at every radius, so the band's share of the mean is the same over the whole travel (0.152 on the preset at 150, 175 and 200 mm, d11:L27, L33, L39).

**(11) Inverse: the radius at a speed.** Porter: h = ((m + m_s) g + F_s)/(m ω²), r = √(L² − h²) (no radius if h ≥ L). Watt: h = g/ω². Hartnell: r = (C + F_s)/(2 a m ω²/b − k b/a) (no radius if the denominator is zero).

**(12) Sleeve response rule (quasi-static).** From the present radius r₀ at a new steady speed ω, with ω_rise(r₀) and ω_fall(r₀) from (10):

- ω_fall(r₀) ≤ ω ≤ ω_rise(r₀): the sleeve does not move (`held-by-friction` when F > 0; `in-balance`, `unstable-balance` or `neutral-balance` when F = 0 and ω equals the balance speed, 2.9).
- ω > ω_rise(r₀): the sleeve rises. If ω_rise grows with r (C + F < 0, always for Porter), the balls stop at the r of (11) with F_s = +F, or at the upper stop if that r is beyond r_high (`rose` or `at-upper-stop`). If ω_rise does not grow with r, the balls run to the upper stop (`at-upper-stop`).
- ω < ω_fall(r₀): the same toward the lower stop with F_s = −F (`fell` or `at-lower-stop`).

The rule states where the sleeve comes to rest; it does not model how it gets there (2.7).

**(13) Units and conversion.** 1 rev/min = π/30 rad/s (YS1).

### 2.7 Exact, approximate, illustrative and idealised (YX1)

| Kind | Quantities | What the real machine has that the model leaves out |
|---|---|---|
| Exact for the stated model | h, ω at a radius, the rise and fall speeds, range, sensitiveness, lift, S, k, S₁*, ω_iso, the class, F_c, the sleeve response (all of (3) to (12)) | — |
| Approximate | none | — |
| Illustrative | A001's throttle link (full open with the sleeve at the bottom, shut at the top, the load needing a throttle opening in proportion) and therefore the speeds it gives for 100, 50 and 0 % load (ch:L365 to L367; d11:L18 to L20) | The engine's torque against speed and throttle; the plan says so (6.5 heading 5) |
| Idealised | all the exact quantities | Mass of the arms; the Hartnell ball's weight (with the balls above the fulcrum it changes the preset's speed by +0.47 % at 100 mm, 0 at 120 mm and −0.31 % at 140 mm, the sign reversing if the balls hang below, d11:L74 to L77); pin friction; friction that is not constant; the motion of balls, sleeve and engine, which is where hunting happens (C8). The sleeve response rule (12) says where the sleeve settles, not how fast |

### 2.8 Outputs

Display precision three significant figures (YS5); the reference keeps full precision.

`d11-governor` (swept run; run outputs and query outputs at r):

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `stabilityClass` (run) | `stable`, `isochronous` or `unstable`, for the frictionless curve (2.6 (8)); Watt and Porter always `stable` | — | valid |
| `riseClass`, `fallClass` (run, F > 0) | the same test on C + F and C − F | — | omitted when F = 0 |
| `sleeveLiftM` (run) | lift over the travel | m (mm) | valid |
| `speedLow`, `speedHigh` (run) | ω at r_low and r_high, with N | rad/s (rev/min) | valid |
| `speedRange` (run) | ΔN (signed; negative when unstable) | rev/min (and rad/s) | valid |
| `sensitiveness` (run) | ΔN/N̄ | — | valid when stable or isochronous (0 for isochronous); **omitted** with applicability "unstable: no working band" when unstable (master S2) |
| `isochronousSpringForceN`, `isochronousSpeed` (run, Hartnell) | S₁*, ω_iso | N; rad/s (rev/min) | valid |
| query `heightM` h (Watt, Porter), `crankTurnRad` ψ (Hartnell) | 2.2 | m (mm); rad (degrees) | valid inside the travel |
| query `liftM` y; `springForceN` S (Hartnell) | 2.2, (6) | m (mm); N | valid |
| query `equilibriumSpeed` ω₀ | (3), (4), (5) with F_s = 0 | rad/s (rev/min) | valid |
| query `riseSpeed`, `fallSpeed` | (10) | rad/s (rev/min) | omitted when F = 0; `fallSpeed` `infeasible`, reason "friction can hold the sleeve up even with the spindle stopped", when m g + m_s g − F ≤ 0 (Porter) or m_s g + S − F ≤ 0 (Hartnell) |
| query `deadBand`, `deadBandShare` | (7) | rev/min; — | omitted when F = 0; not valid when `fallSpeed` is not |
| query `controllingForceN` F_c | m ω₀² r | N | valid |

`d11-sleeve-response` (static run): `newRadiusM` r (m, mm), `liftM`, `state` (one of `held-by-friction`, `in-balance`, `rose`, `fell`, `at-upper-stop`, `at-lower-stop`, `unstable-balance`, `neutral-balance`), `riseSpeed` and `fallSpeed` at the new radius (with the validity above), `equilibriumRadiusM` for this speed with no friction (valid; `underdetermined`, reason "any radius balances at this speed", for an isochronous setting at ω_iso; omitted when outside the travel, with state of the stop).

`d11-hartnell-design` (static helper): `springForceLowN` S₁, `springForceHighN` S₂, `springStiffnessNPerM` k, `liftM`, `isochronousSpringForceN` S₁*, `designClass`.

### 2.9 Invalid, boundary and event states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Held by friction | F > 0 and ω_fall ≤ ω ≤ ω_rise at r₀ | response `valid`, state `held-by-friction` | "The sleeve stays put: friction holds it." |
| In balance | F = 0, stable, ω = ω₀(r₀) | response `valid`, `in-balance` | "The balls stay where they are: this is their speed." |
| Rose, fell | the rule (12) moves the balls inside the travel | response `valid`, `rose` or `fell` | "The balls move out to {r} mm and the sleeve rises to {y} mm." / "The balls move in to {r} mm and the sleeve falls to {y} mm." |
| At a stop | the new radius would be beyond r_high or r_low | response `valid`, `at-upper-stop` or `at-lower-stop`; `equilibriumRadiusM` omitted | "The balls are out as far as they can go: the sleeve is on its top stop." / "The balls are in as far as they can go: the sleeve rests on its bottom stop." |
| Isochronous setting | C = 0 (within the band of 2.3) | run `valid`, class `isochronous`; range 0 and sensitiveness 0 (valid zeros) | "This spring holds the balls at one speed, {N} rev/min, wherever they are." |
| Isochronous at its speed | isochronous and ω = ω_iso | response `valid`, `neutral-balance`, `equilibriumRadiusM` `underdetermined` | "At {N} rev/min the balls can rest anywhere, so the speed alone cannot place them. The smallest change sends them to a stop." |
| Isochronous at another speed | isochronous and ω ≠ ω_iso | response `valid`, `at-upper-stop` or `at-lower-stop` | the stop sentences above |
| Unstable setting | C > 0 | run `valid`, class `unstable`; range negative; sensitiveness omitted, "unstable: no working band" | "The faster it runs, the further in the balls go. This governor cannot hold a speed." |
| Unstable balance | unstable, F = 0, ω = ω₀(r₀) | response `valid`, `unstable-balance` | "The balls balance here, but any change in speed sends them to a stop." |
| Friction changes the class | C + F and C − F of different sign | run `valid`; `riseClass` and `fallClass` differ | More only: "With this much friction the rising sleeve behaves as unstable and the falling one as stable." |
| Friction too large to fall | m g + m_s g − F ≤ 0 (Porter) or m_s g + S − F ≤ 0 (Hartnell) | `fallSpeed` `infeasible`, `d11.friction-holds-sleeve` | "Friction at the sleeve is larger than the weight it carries: once the sleeve has risen it would stay up even with the engine stopped." |
| Arms cannot reach | Watt or Porter with r_high ≥ L | run `infeasible`, `d11.arm-too-short` | "The arms are {L} mm long, so the balls cannot reach {r} mm." |
| Crank cannot reach | Hartnell with |r − r_f| ≥ a for some r of the travel | run `infeasible`, `d11.crank-too-short` | "The ball arm is {a} mm long, so the balls cannot reach {r} mm." |
| Design needs a falling spring force | helper with k < 0 | `infeasible`, `d11.design-stiffness-negative` | "A spring cannot do this: its force would have to fall as it is squeezed. Choose a higher speed at the larger radius." |
| Design needs a pulling spring | helper with S₁ < 0 or S₂ < 0 | `infeasible`, `d11.design-spring-pulls` | "At these speeds the sleeve's weight alone is too much: the spring would have to pull the sleeve up." |
| Mass, length or stiffness out of domain | m ≤ 0, L, a, b, r_f ≤ 0, k < 0, S₁ < 0, F < 0, m_s < 0 | `invalid-input`, `d11.mass-not-positive`, `d11.length-not-positive`, `d11.value-negative`, with the field | "The {quantity} must be more than zero." / "The {quantity} cannot be negative." |
| Travel in the wrong order | r_low ≥ r_high (or r₁ ≥ r₂) | `invalid-input`, `d11.travel-order` | "The inner stop must be closer to the spindle than the outer stop." |
| Present radius outside the travel | r₀ < r_low or r₀ > r_high | `invalid-input`, `d11.radius-outside-travel` | "The balls must start between {r_low} and {r_high} mm." |
| Negative speed | ω < 0 | `invalid-input`, `d11.rate-negative` | "Give the speed as a size." |
| Outside the range, wrong key or type | any value outside 2.3 to 2.5; an unknown type; a key of another type; non-finite; missing | `invalid-input`, `d11.out-of-range` or `d11.not-valid`, with the field | "Choose a {quantity} from {low} to {high} {unit}." / "Enter a number for {quantity}." |
| Query outside the travel | r < r_low or r > r_high | query `unsupported`, `d11.radius-out-of-range` | "The balls only move between {r_low} and {r_high} mm." (export and tests only) |

There are **no events** and **no branches** in the models; there is **no singular state** inside the valid domain (h > 0 and r > 0 throughout; the Hartnell inverse (11) has a zero denominator only at the isochronous speed, which is the named `neutral-balance` state). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.10 What D11 owns, and who may consume it (candidate, not frozen)

D11 owns exactly these equations (master P2; chapter plan YE6):

1. The equilibrium speed of the Watt governor (3), the Porter governor with equal arms and both pivots on the axis (4), and the Hartnell governor with the ball's weight neglected (5) with its spring (6).
2. Range, sensitiveness and the stable, isochronous and unstable classes (7), (8), the isochronous spring setting and speed, and the controlling force.
3. The rise and fall speeds and the dead band with a constant sleeve friction (10), and the quasi-static sleeve response (12).
4. Hartnell spring design from two points (9).
5. The sentence contrasting a governor with a flywheel (chapter plan CY-17, D part section 9; D03 may quote it).

D11 consumes F01's friction law and rule FR1 **as words** (plan YM6) and calls no F01 function; the friction force F is a given, so F01's `f01-block-on-plane` is not used. Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)` and `query(run, rSI)` for the swept `d11-governor`; `validate` and `solve` for the static `d11-sleeve-response` and `d11-hartnell-design`. Snapshots: topicId `D11`, modelVersion `0.1.0`, schemaVersion 1, conventionId `D11-governor-rz-v1`, solverConfig `{}`.

Candidate consumers: none proposed (chapter plan YM2 lists none). D11 does **not** own: flywheel energy and speed fluctuation (D03), the friction law (F01), the linkage and degree-of-freedom ideas it borrows (M01), engine torque (D02), or the motion of a governed engine.

### 2.11 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Ball radius r in metres, r_low ≤ r ≤ r_high, both ends included; every displayed or exported value at a radius is an exact closed-form query |
| Curve on the stage | The speed-against-radius curve is drawn through the exact query values at 50 equal intervals, joined by straight segments (illustrative drawing). The largest gap between such a segment and the curve is 0.0034 rev/min on the Porter preset and 0.00091 rev/min on the Hartnell 1000 N curve, against 0.013 and 0.0036 at 25 intervals and 0.00087 and 0.00023 at 100 (each halving of the step divides it by about four, d11:L179 to L182); all far below the display's three significant figures |
| Cursor | In More, a radius cursor that steps by one grid interval (1 mm on the Porter preset, 0.8 mm on the Hartnell preset) with buttons and arrow keys; it reads the exact query at that radius. The cursor is not a parameter (master S3). A new committed run keeps the cursor if it is inside the new travel, otherwise moves it to r_low |
| Static models | `d11-sleeve-response` and `d11-hartnell-design` have no coordinate, cursor or sampling |
| Export grid | 50 equal intervals of r, both ends included, plus the cursor row; the grid is recorded in the export (E2) |
| Convergence | Not applicable to the model (closed forms); the drawing's chord test above stands in for grid refinement (master S4) |

## 3. Teaching content and experiment design

**Learner text (Phase B).** The learner wording of this section is in `draft/content.md`, one block per stable ID, each opened by a marker `<!-- block: ID | kind: … -->` that is not learner text: `D11-intro` (3.1); `D11-C1` to `D11-C8` (3.2); `D11-A001` to `D11-A003` (3.3); `D11-P001` to `D11-P008` (3.4); `D11-P101` to `D11-P108` (3.5, with the answer rule of 3.6); `D11-recap` (3.7); `D11-FIG1` to `D11-FIG6` (figure briefs, each with its text alternative). The block kinds follow the lesson and problem data the application already renders, so the text can be moved into `lesson.ts` at T2 without rewriting. Where this section and the manuscript differ, this section governs until the manuscript is reviewed.

### 3.1 Overview (route `intro`)

- **Application and question.** The generator set (1.3) and the driving question. Figure D11-FIG1 (original, procedural): the engine, the generator and the lamps; the governor on top of the engine, its sleeve linked to the throttle; a speed readout.
- **Prerequisite refresher.** Two sentences with links: "In Links, joints and constrained motion you met pinned links and a sleeve that slides on a shaft. In Friction and inclined plane you met friction that acts against the way a body slips."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 50 minutes."
- **Optional question (unmarked):** "The lights go off and the engine starts to speed up. Will a heavier flywheel bring the speed back down?" The answer is given in C1.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| D11-C1 | Governor or flywheel | "An engine's speed can change in two ways. Inside each engine cycle (one turn for a two-stroke engine, two for a four-stroke) it speeds up and slows down as the power strokes come and go: a flywheel evens that out by storing and giving back energy. When the load changes, the mean speed itself drifts: a governor notices and moves the throttle. A flywheel cannot change the mean speed; a governor does not smooth the speed inside a cycle." | D11-FIG2: speed against time for a few engine cycles, a small ripple (flywheel's job) on a level that steps when the load drops (governor's job) | M-a | "Lights off, engine speeding up: flywheel or governor?" |
| D11-C2 | The balls are pulled in, not pushed out | "Each ball goes round in a circle. To do that it must be pulled toward the spindle with m ω² r. The arms give that pull. Go faster and the arms must pull harder, so the balls ride out until the arms can." | D11-FIG3: one ball with its weight, the arm's pull and their sum, the pull m ω² r toward the axis | M-e | "If the speed doubles, how much harder must the arms pull?" |
| D11-C3 | Watt and Porter | "With only arms and balls (Watt), the speed depends on the height h alone: ω² = g/h. Hang a heavy sleeve on lower arms (Porter) and the arms must also hold the sleeve up, so the same height needs more speed: ω² = (m + m_s) g/(m h). The Porter formula needs all four arms equal and pinned on the spindle axis. The preset's Porter runs three times faster than a Watt at the same height." Headline: 200.6 rev/min against 66.9 rev/min at 150 mm (ch:L357) | D11-FIG4: the front view of a Watt and a Porter at the same h, with h, r, L labelled | M-b | "Make the sleeve heavier: will the governor run slower or faster?" |
| D11-C4 | Travel, range and sensitiveness | "The balls can only move between two stops. The speeds at the two stops differ by the range. The range divided by the mean speed is the sensitiveness: a smaller number means the governor holds the speed closer." Preset: 200.6 to 231.6 rev/min, range 31.0, sensitiveness 0.144 (ch:L357 to L361) | The speed-against-radius curve with the two stops marked | — | "Which would you rather have on a generator: a range of 31 rev/min or 3?" |
| D11-C5 | Friction at the sleeve | "Friction at the sleeve acts against the way the sleeve moves, or is about to move. Speeding up, it holds the sleeve down, so the speed must rise a little more before the sleeve moves. Slowing down, it holds the sleeve up. So there are two speeds, and between them nothing moves: the dead band." | D11-FIG5: the sleeve with its weight and the friction drawn down (rising) and up (falling); the two speeds on the curve | M-d | "Friction 20 N: will the sleeve move at the old speed when you speed up?" |
| D11-C6 | A spring instead of weight: Hartnell | "A Hartnell governor uses bell cranks: the ball arm is upright and the sleeve arm level. A stiff spring pushes the sleeve down. The arms' pull on each ball balances the spring and sleeve load through the crank: m ω² r a = ½ (m_s g + S) b. As the balls go out the spring is squeezed harder." | D11-FIG6: the Hartnell front view, the crank with a, b, r_f, the spring above the sleeve | — | "Squeeze the spring harder at the start: higher or lower speed?" |
| D11-C7 | Stable, isochronous, unstable | "A governor is stable if it needs more speed to push the balls further out. If one speed holds the balls anywhere, it is isochronous: it sounds perfect, but it cannot choose a position, so the sleeve swings from stop to stop. If it needs less speed further out, it is unstable and cannot hold a speed at all. For a Hartnell governor the spring setting decides: below S₁* = k (b/a) r_low − m_s g it is stable." In More, the controlling-force picture (2.6 (8)) | The three speed curves of A003 on one scale | M-c | "Which setting would you fit to a generator?" |
| D11-C8 | What the model leaves out | "These are balance speeds: where the balls come to rest. A real governor and engine take time to settle. If the governor is too sensitive it overshoots, the throttle swings open and shut and the speed rises and falls again and again: this is hunting. The effort of a governor (the force it can give the throttle for a small change of speed) and its power (that force times the sleeve's travel) measure how well it can move a stiff throttle; they are named here and not computed." | — | M-c | — |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision YD-7). Controls: the activity's action, Reset this, the activity's selector or switch, More, Next (five at most; X1, V2). There is no Play button: A001 and A002 are steady states committed by a choice, and A003's action draws the curve (master U8: no no-op controls; finding 5.5-F15). On entry the stage shows the governor's front view and the speed-against-radius axes, empty, that fill point by point as the learner acts (YN5, the one X1 exception: the curve is the topic's main idea); at most two figures with units on entry. No Plant visit (YN4, YD-6). Policy `2d-only` (4.1).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (D11-A001) | Change the load | "Switch the load from full to half to none and watch the balls." | Load buttons 100 %, 50 %, 0 % (one selector) | 100 %: "At full load the throttle is wide open, the sleeve is on its bottom stop and the engine runs at 201 rev/min." 50 %: "At half load the balls move out, the sleeve rises 50 mm and the engine settles at 214 rev/min." 0 %: "With no load the balls move out to the top stop, the sleeve rises 100 mm and the engine settles at 232 rev/min instead of 201." (ch:L365 to L367; d11:L18 to L20) | The curve with its three points; the Watt curve with the same arms (66.9 to 77.2 rev/min, ch:L357 to L359) and the sentence "Without the heavy sleeve the same arms would run three times slower."; range 31.0 rev/min and sensitiveness 0.144 (ch:L361); the remark "The throttle link here is a simple drawing: wide open at the bottom, shut at the top. A real engine's speed also depends on how its torque changes." (2.7); the card "A heavier flywheel?" with the C1 sentence |
| 2 (D11-A002) | Sticky sleeve | "With friction at the sleeve, change the speed slowly, up and then down." | Speed slider 150 to 260 rev/min in steps of 1 rev/min, with − and + buttons; friction switch 20 N or none | First rise: "Going up, the sleeve did not move until {228} rev/min." First fall after a rise: "Coming down, it stayed put until {N} rev/min." (the model's fall speed at the radius reached: 206 rev/min after a rise to 240, 213 after reaching the top stop, d11:L45, L46). Once both are seen: "At 175 mm the sleeve does not move at all between 196 and 228 rev/min." (d11:L31, L32). Friction off: "Without friction the sleeve follows every change of speed." | Dead band 32.2 rev/min at 175 mm, 0.152 of the mean, and the same share at every radius (d11:L27, L33, L39); the two speeds on the curve as a band; ω_rise² − ω₀² = ω₀² − ω_fall² shown with numbers; the chapter plan's values at the bottom stop (215.2 and 184.8 rev/min, ch:L370) with the remark "On the bottom stop the sleeve cannot fall anyway, so the lower speed is only seen once the sleeve has lifted." |
| 3 (D11-A003) | Set the spring | "Choose the spring's setting and run the governor through its travel." | Spring-force buttons 1000 N, 1284 N (isochronous, the model's S₁* exactly), 1500 N (one selector); action "Run through the travel" draws the curve from 100 to 140 mm | 1000 N: "The faster it runs, the further out the balls go: stable. 399 to 414 rev/min." 1284 N: "One speed, 450 rev/min, holds the balls anywhere: isochronous." 1500 N: "The balls go out as the speed falls: unstable. 485 down to 475 rev/min." (ch:L376 to L378; d11:L65 to L73) | The three curves on one scale; S₁* = 1284.3 N and the rule "below it, stable" (ch:L375); the controlling-force line for each setting; spring force and sleeve lift (26.7 mm, ch:L379); the card "Try a speed" (the response states of 2.9 at 1 rev/min above and below the balance speed, d11:L82 to L90); the remark "The balls' own weight is left out here; it would change these speeds by less than half a percent." (d11:L75 to L77); the hunting sentence of C8 for the isochronous setting |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| D11-A001 | LO1 (main), LO4 | Full load selected; sleeve on its bottom stop; curve axes 140 to 240 rev/min against 150 to 200 mm, the first point drawn | Explored after all three loads have been chosen | The observation sentence with model values. The optional guess before 0 %: "faster", "slower", "the same" | P001, P004, P101, P102 |
| D11-A002 | LO2 (main) | Porter preset; balls at 175 mm; 212 rev/min; friction 20 N on; the held sentence shown | Explored after one rise and one fall of the sleeve | The observation sentences. The optional guess before the first step up: "moves at once", "needs a bit more speed" | P002, P005, P103, P104 |
| D11-A003 | LO3 (main) | Hartnell preset, 1000 N selected, curve not drawn | Explored after all three settings have been run | The observation sentence. The optional guess before 1500 N: "stable", "one speed", "cannot hold a speed" | P003, P006, P105, P106 |

Handle details. Every choice, switch and slider step is a committed case (master U4: a changed valid commit creates one run; an identical snapshot may reuse its result). In A002 each speed step is one run of `d11-sleeve-response` from the radius of the previous run; the sequence 212, 227, 228, 240, 249, 220, 197, 196, 190, 184, 212 rev/min gives held, held, rose to 175.3 mm, rose to 191.4 mm, top stop, held, fell to 177.5 mm, fell to 175.7 mm, fell to 163.3 mm, bottom stop, held (d11:L42 to L52). Reset this restores the starting state. Keyboard: Tab to each control, Space or Enter to choose; the slider takes arrow keys (1 rev/min) and Page Up/Down (10 rev/min) (X9). The guess is never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Equilibrium speed of a Watt or Porter governor at a radius; range and sensitiveness | P001 | P004 |
| M2 Rise and fall speeds with sleeve friction; dead band | P002 | P005 |
| M3 Hartnell spring design from two points, and the class of the setting | P003 | P006 |
| M4 Governor or flywheel (reasoning) | P007 | P008 |

Mapping to the chapter plan's case names (finding 5.5-F10):

| Plan case (6.5 heading 9) | This file | Kind |
|---|---|---|
| D11-W1 Porter 2.5 kg, 20 kg, 300 mm | D11-P001 | worked (Watt comparison added) |
| D11-W2 the W1 governor with 30 N friction | D11-P002 | worked |
| (none) | D11-P003 Hartnell design | worked, new (finding 5.5-F11) |
| D11-P1 Watt at 75 and 80 rev/min | D11-P004 | practice (arm length added, finding 5.5-F21) |
| (none) | D11-P005 Porter with friction | practice, new (5.5-F11) |
| D11-P2 Hartnell design | D11-P006 | practice (fulcrum radius and class added) |
| (none) | D11-P007, D11-P008 governor or flywheel | worked and practice, new (5.5-F11) |
| Starter section 5 hand-check | D11-F0 | fixture |
| Presets (6.5 heading 5) | D11-A001 to A003, D11-F1 to F18 | activities and fixtures |

All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P004, P007, P008 intermediate; the others advanced. Each worked case shows given and unknown, the front view of the case with r, h (or a, b, r_f) labelled, the principle, substitutions with units, the result and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. Lab links: P002 opens A002; P006 opens A003; the others have no lab link. Answers are checked with the rule of 3.6.

**D11-P001 (worked; M1; plan W1).** A Porter governor has balls of 2.5 kg each and a sleeve of 20 kg. All four arms are 300 mm long, and the upper and lower arms are pinned on the spindle axis. The balls move between 180 mm and 220 mm from the axis. Find the speeds at the two ends of the travel, the sleeve's lift, the range and the sensitiveness. How fast would a Watt governor with the same arms run at 180 mm?
1. Heights: h = √(L² − r²). At 180 mm: √(300² − 180²) = 240.0 mm. At 220 mm: √(300² − 220²) = 204.0 mm.
2. Porter: ω² = (m + m_s) g/(m h) = 22.5 × 9.80665/(2.5 × 0.240) = 367.7, ω = 19.18 rad/s = 183.1 rev/min at 180 mm. At 220 mm: 22.5 × 9.80665/(2.5 × 0.2040) = 432.7, ω = 20.80 rad/s = 198.6 rev/min.
3. The sleeve sits at 2h below the top pivot, so it rises 2 × (240.0 − 204.0) = 72.08 mm.
4. Range 198.6 − 183.1 = 15.52 rev/min; mean 190.9 rev/min; sensitiveness 15.52/190.9 = 0.0813.
5. Watt at 180 mm: ω² = g/h = 9.80665/0.240, ω = 6.392 rad/s = 61.04 rev/min, one third of the Porter speed (√(22.5/2.5) = 3): the sleeve's weight makes the governor run faster.
Answers: 183.1 and 198.6 rev/min (19.18 and 20.80 rad/s); lift 72.1 mm; range 15.5 rev/min; sensitiveness 0.0813; Watt 61.0 rev/min (ch:L382 to L384; d11:L98 to L105). Interpretation: the balls move out only 40 mm while the speed changes by 8 %.

**D11-P002 (worked; M2; plan W2).** The governor of P001 has 30 N of friction at its sleeve. With the balls at 180 mm, at what speeds does the sleeve start to rise and to fall? What is the dead band, and what share of the mean speed is it?
1. Rising: friction acts down with the weight: ω² = (m g + m_s g + F)/(m h) = (22.5 × 9.80665 + 30)/(2.5 × 0.240) = 417.7, ω = 20.44 rad/s = 195.2 rev/min.
2. Falling: friction acts up: ω² = (220.65 − 30)/0.600 = 317.7, ω = 17.83 rad/s = 170.2 rev/min.
3. Dead band 195.2 − 170.2 = 24.96 rev/min; mean of the two 182.7 rev/min; share 0.137.
4. Check: the no-friction speed, 183.1 rev/min, is 12.05 rev/min below the rise speed and 12.90 above the fall speed. The band is even in ω² (50.0 rad²/s² either side, d11:L113), not in rev/min.
Answers: rises at 195.2 rev/min, falls at 170.2 rev/min; dead band 25.0 rev/min, 0.137 of the mean (ch:L387, L388; d11:L108 to L113). Interpretation: inside this band the engine's speed can wander and the throttle does not move.

**D11-P003 (worked, new; M3).** A Hartnell governor has balls of 2.5 kg, a ball arm of 150 mm and a sleeve arm of 100 mm; the sleeve has a mass of 6 kg. It must run at 280 rev/min with the balls 120 mm from the axis and at 300 rev/min with them at 150 mm. Find the spring force at each radius, the sleeve's lift, the spring's stiffness, and say whether the governor is stable.
1. Balance of one crank: m ω² r a = ½ (m_s g + S) b, so S = 2 a m ω² r/b − m_s g.
2. At 120 mm: ω = 280 × π/30 = 29.32 rad/s; m ω² r = 2.5 × 29.32² × 0.120 = 257.9 N; S₁ = 2 × 0.150 × 257.9/0.100 − 6 × 9.80665 = 773.8 − 58.84 = 714.9 N.
3. At 150 mm: ω = 31.42 rad/s; m ω² r = 370.1 N; S₂ = 3 × 370.1 − 58.84 = 1051.5 N.
4. Lift: (b/a)(r₂ − r₁) = (100/150) × 30 = 20.0 mm. Stiffness k = (1051.5 − 714.9)/0.0200 = 16 830 N/m.
5. Class: the speed rises as the balls go out (280 to 300 rev/min), so it is stable. Check by the rule: S₁* = k (b/a) r₁ − m_s g = 16 828 × 0.6667 × 0.120 − 58.84 = 1287.4 N; S₁ = 714.9 N is below it: stable.
Answers: 715 N and 1051 N; lift 20.0 mm; 16 830 N/m (16 827.7); stable (d11:L122 to L124). Check: at 135 mm the same spring gives 291.3 rev/min, between the two (d11:L124).

**D11-P004 (practice; M1; plan P1).** A Watt governor's arms are 300 mm long and pinned on the spindle axis. Find the height h and the ball radius when it runs at 75 rev/min and at 80 rev/min. By how much do the balls rise?
Hints: (1) "For a Watt governor ω² = g/h, with ω in rad/s." (2) "Then r = √(L² − h²)."
Solution: 75 rev/min = 7.854 rad/s; h = 9.80665/7.854² = 0.15898 m = 159.0 mm; r = √(300² − 159.0²) = 254.4 mm. 80 rev/min = 8.378 rad/s; h = 139.7 mm; r = 265.5 mm. The height falls by 19.25 mm, so the balls rise 19.25 mm (ch:L391 to L393; d11:L128 to L130). Interpretation: at these slow speeds 5 rev/min more lifts the balls 19 mm; the movement shrinks quickly as the speed rises (from 300 to 320 rev/min h changes only from 9.94 to 8.73 mm, d11 output section 18), so at high speed a Watt governor hardly moves and it suits only slow engines.

**D11-P005 (practice, new; M2).** A Porter governor has balls of 4 kg, a sleeve of 30 kg and arms of 350 mm, all pinned on the axis. At a ball radius of 200 mm there is 40 N of friction at the sleeve. Find the height h, the speeds at which the sleeve starts to rise and to fall, the dead band and its share of the mean speed.
Hints: (1) "h = √(L² − r²). Rising, friction adds to the sleeve's weight; falling, it takes away." (2) "ω² = (m g + m_s g ± F)/(m h)."
Solution: h = √(350² − 200²) = 287.2 mm. Rising: ω² = (34 × 9.80665 + 40)/(4 × 0.2872) = 325.0, ω = 18.03 rad/s = 172.2 rev/min. Falling: (333.4 − 40)/1.1489 = 255.4, ω = 15.98 rad/s = 152.6 rev/min. Dead band 19.55 rev/min, 0.120 of the mean (d11:L133 to L141). Interpretation: without friction it would run at 162.7 rev/min, inside the band.

**D11-P006 (practice; M3; plan P2).** A Hartnell governor has balls of 1.8 kg, a ball arm of 100 mm, a sleeve arm of 60 mm and a sleeve of 4 kg. It is to run at 300 rev/min with the balls at 90 mm and at 315 rev/min with them at 120 mm. Find the spring forces, the stiffness and the sleeve's lift. Is the setting stable?
Hints: (1) "S = 2 a m ω² r/b − m_s g at each radius." (2) "The sleeve lifts (b/a)(r₂ − r₁); k is the change of force over the lift."
Solution: 300 rev/min = 31.42 rad/s: S₁ = 2 × 0.100 × 1.8 × 31.42² × 0.090/0.060 − 4 × 9.80665 = 533.0 − 39.2 = 493.7 N. 315 rev/min = 32.99 rad/s: S₂ = 744.2 N. Lift (60/100) × 30 = 18.0 mm; k = 250.5/0.0180 = 13 920 N/m (13 916). Stable: the speed rises outward; S₁ = 493.7 N is below S₁* = 712.2 N (ch:L397 to L399; d11:L145).

**D11-P007 (worked, new; M4).** A one-cylinder diesel engine drives a generator for a workshop. Its speed rises and falls a little in every engine cycle, and when the welding machine is switched on the speed drops and stays low. What does a flywheel do here, and what does a governor do?
1. In each cycle the engine gives its push in one stroke and the generator takes power all the time, so the speed ripples once per cycle. That is a fluctuation within a cycle: a flywheel stores energy when the engine pushes and gives it back between pushes, so the ripple is smaller.
2. The welding machine raises the load for minutes. The mean speed falls and stays down: no amount of flywheel brings it back, because the flywheel only lends energy and is paid back within the cycle.
3. A governor senses the lower mean speed (its balls move in), and through the sleeve gives the engine more fuel, so the engine settles near its old speed.
Answer: the flywheel keeps the speed steady within each cycle; the governor restores the mean speed when the load changes. Interpretation: a generator set needs both.

**D11-P008 (practice, new; M4).** A water pump is driven by a small petrol engine. When a second hose is opened the pump needs more power for an hour. The engine also has a slight speed ripple in every cycle. Which device keeps the pump running at nearly the same speed after the second hose is opened, and which reduces the ripple?
Hints: (1) "Is the change inside one turn, or does it last?" (2) "A flywheel cannot change the mean speed."
Solution: the second hose is a lasting change of load, so the governor deals with it by opening the throttle; the ripple within each cycle is smoothed by the flywheel (C1).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision). No item depends on the current Experiment case. Answers are computed by `reference/d11_reference.py`; item wording is draft `[New]`; g = 9.80665 m/s² is printed with every numerical item.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| D11-P101 | LO1 | "A Watt governor's arms are 200 mm long, pinned on the spindle axis. The balls run 120 mm from the axis. At what speed, in rev/min?" | 74.8 rev/min (74.7604; 7.82889 rad/s) (d11:L149) | (1) "First find the height h = √(L² − r²)." (2) "ω² = g/h." | If 66.9: "h is the height of the pivot above the balls, not the arm's length." If 86.3: "h is not the radius: h = √(200² − 120²) = 160 mm." (d11:L149) |
| D11-P102 | LO1 | "A Porter governor has balls of 3 kg, a sleeve of 25 kg and four arms of 250 mm pinned on the axis. The balls move from 150 mm to 180 mm. Find the speeds at the two ends, the range and the sensitiveness." | 204 and 219 rev/min (204.284, 219.335); range 15.1 rev/min (15.0509); sensitiveness 0.0711 (0.0710586) (d11:L150 to L154) | (1) "h at each end, then ω² = (m + m_s) g/(m h)." (2) "Sensitiveness = range ÷ mean of the two speeds." | If 66.9 and 71.8: "That is the Watt speed. The sleeve's weight must be held up too: multiply by √((m + m_s)/m)." (d11:L154) |
| D11-P103 | LO2 | "A Porter governor has balls of 2 kg, a sleeve of 18 kg and arms of 300 mm pinned on the axis. With the balls at 200 mm there is 25 N of friction at the sleeve. At what speeds does the sleeve start to rise and start to fall?" | rises at 212 rev/min (212.344), falls at 187 rev/min (186.802) (d11:L155 to L158) | (1) "Rising, friction acts down with the sleeve's weight." (2) "ω² = (m g + m_s g ± F)/(m h)." | If both 200 (199.98): "That is the speed without friction. Friction gives two speeds, one each side." If the two are swapped: "Rising, friction pushes the sleeve down, so it needs the larger speed." |
| D11-P104 | LO2 | "A Hartnell governor has balls of 1.5 kg, a ball arm of 100 mm and a sleeve arm of 70 mm; the sleeve is 3 kg. With the balls at 100 mm the spring pushes the sleeve down with 600 N, and there is 15 N of friction at the sleeve. At what speeds does the sleeve start to rise and to fall?" | rises at 370 rev/min (370.292), falls at 362 rev/min (361.570) (d11:L161, L162) | (1) "m ω² r a = ½ (m_s g + S ± F) b." (2) "Rising: + F." | If 529: "The arms are the other way round: the ball arm a goes with m ω² r, the sleeve arm b with the sleeve load." If 524: "Each crank carries half the sleeve load: ½ (m_s g + S ± F)." (d11:L163) |
| D11-P105 | LO3 | "A Hartnell governor has balls of 2 kg, a ball arm of 120 mm, a sleeve arm of 90 mm and a sleeve of 8 kg. It must run at 360 rev/min with the balls at 100 mm and at 380 rev/min with them at 130 mm. Find the two spring forces and the stiffness." | 680 N (679.532) and 1019 N (1019.456); 15 100 N/m (15 107.7) (d11:L164, L165) | (1) "S = 2 a m ω² r/b − m_s g." (2) "The spring is squeezed by the sleeve's lift (b/a)(r₂ − r₁), not by r₂ − r₁." | If 11 300 N/m: "The spring moves with the sleeve: divide by the lift (b/a)(r₂ − r₁) = 22.5 mm." If 758 and 1098 N: "The spring carries less than the balls' pull needs: subtract the sleeve's weight m_s g." (d11:L165) |
| D11-P106 | LO3 | "A Hartnell governor has balls of 1.6 kg, a ball arm of 100 mm, a sleeve arm of 80 mm, a sleeve of 4 kg and a spring of 15 000 N/m. The balls' inner stop is at 90 mm. Find the spring force at the inner stop that makes it isochronous. Then say whether it is stable, isochronous or unstable with a force of (a) 900 N, (b) 1200 N at the inner stop." | 1041 N (1040.77); (a) stable, (b) unstable (d11:L166 to L169) | (1) "Isochronous when S₁ = k (b/a) r_low − m_s g." (2) "Less spring force than that: stable." | If (a) unstable, (b) stable: "Check with speeds: with 900 N it runs 488 rev/min at 90 mm and 494 at 110 mm, faster further out: stable." If 1080: "Take away the sleeve's weight, 4 × 9.80665 N." |
| D11-P107 | LO4 | "A punching press is driven by a small motor. Each punch takes a large burst of energy once every two seconds, and the speed dips during the punch and recovers before the next. Which keeps this dip small: (a) a heavier flywheel, (b) a governor, (c) both equally?" | (a) | (1) "Does the dip happen inside each cycle, or does the mean speed change for good?" (2) "Which device stores energy and gives it back inside a cycle?" | If (b): "The mean speed does not change: the dip is inside each cycle, which is a flywheel's job." If (c): "A governor cannot act inside one cycle; it corrects the mean speed." |
| D11-P108 | LO4 | "A hostel's generator: in the evening the load rises from 20 % to 90 % over a few minutes, and the engine's mean speed falls by 8 % unless something opens the throttle. Which brings the mean speed back: (a) a heavier flywheel, (b) a governor, (c) both? And can a heavier flywheel alone bring it back: yes or no?" | (b); no | (1) "Is this a change inside each cycle or a lasting change of load?" (2) "A flywheel only lends energy within a cycle." | If (a) or yes: "A flywheel cannot change the mean speed: once its energy is lent, it must be paid back. The governor opens the throttle." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending faculty: rtol = 0.01 for every quantity (accepts three-figure rounding, g = 9.81 and π = 3.14; rejects every slip listed in 3.5), and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| speed | 0.01 rad/s; 0.1 rev/min | height, radius, lift | 0.1 mm |
| range, dead band (differences of two speeds) | 1 rev/min (a learner who rounds each speed to three figures may be up to 1 rev/min off) | force | 1 N |
| sensitiveness, band share | 0.005 (for the same reason) | stiffness | 10 N/m |

A **class** (stable, isochronous, unstable) and a **device** (flywheel, governor, both; yes or no) are answered by choosing, never by typing, and marked by exact match. An item with several parts is marked part by part. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (chapter plan draft, with "turn" corrected to "cycle", 5.5-F26): "A flywheel evens out the speed within a cycle. A governor moves the throttle when the load changes, and settles at a new mean speed."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Height | h = √(L² − r²) | arms pinned on the axis |
| Watt | ω² = g/h | arms and balls only |
| Porter | ω² = (m g + m_s g ± F)/(m h) | equal arms, pivots on the axis; + rising, − falling |
| Hartnell | m ω² r a = ½ (m_s g + S ± F) b; S = S₁ + k (b/a)(r − r_low) | ball weight left out |
| Range, sensitiveness | ΔN = N_top − N_bottom; ΔN/N̄ | over the travel |
| Stable | Hartnell: S₁ < k (b/a) r_low − m_s g | isochronous at equality |
| Design | S = 2 a m ω² r/b − m_s g; k = ΔS/((b/a) Δr) | two stated points |

- **Words:** equilibrium speed, range, sensitiveness, stable, isochronous, unstable, dead band, controlling force (computed); hunting, effort, power (described).
- **Limitations:** balance speeds only; arms without mass; no engine model; the Hartnell ball's weight left out.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Gyroscopic effects (D12) in the catalogue order; linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table, the three spring curves and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): stage = the governor's front view and the speed-against-radius graph side by side; instruction above, observation below in a fixed place; controls directly under the stage. Desktop: drawing left, graph right, inspector minimal (no parameter panel). Mobile: drawing, graph, instruction, observation, controls, More. Essential controls: the activity's action or selector, the second switch (A002), Reset this, More, Next. Advanced (More): numbers, equations, the Watt curve, the band, the controlling-force line, the radius cursor, Undo |
| Parameter schema | No numeric entry in the Experiment. A001: load selector (three values); A002: speed slider 150 to 260 rev/min, step 1, with − and + buttons, and the friction switch; A003: spring selector (three values) and "Run through the travel". Hidden effective values (governor type, m, m_s, L or a, b, r_f, k, S₁, travel, F) are listed in More and exported |
| Diagram | Front view (2.2): the spindle, the two arms (and lower arms or bell cranks), the balls, the sleeve, the stops as short bars, the spring (Hartnell) as a zigzag above the sleeve; the throttle link (A001) as a simple lever labelled "illustrative". Positions come from the run's query at r; the renderer computes nothing (master A3, U7). Forces in More only: on one ball, its weight and the arm's pull, with the sum m ω² r toward the axis, at one fixed arrow length per force and the size in the table (U5: vector scale distinct from geometry); colour never the only distinction (U3). Text alternative: "Balls 175 mm from the spindle, sleeve raised 43 mm, 212 rev/min, friction holding the sleeve." (values from the run) |
| Graph | Speed in rev/min up, ball radius in mm across, fixed axes per activity (A001 and A002: 140 to 260 rev/min, 150 to 200 mm; A003: 380 to 500 rev/min, 100 to 140 mm), never rescaled while the learner works; points added as the learner acts; the curve per 2.11; the A002 band drawn as two curves with the gap shaded; the stops as vertical lines. A table below lists the points (radius, speed, state): it is the accessible numeric equivalent |
| Playback | None. A003's "Run through the travel" draws the curve from r_low to r_high over about 2 s of screen time as a display effect, or at once with reduced motion; the numbers come from the queries, not from an animation clock (U4) |
| Construction | Not applicable: no graphical construction method is taught in D11 (L3). The controlling-force line is drawn by the model, not by the learner |
| Compare, feedback, saved observation | A003 keeps the three curves on one scale from immutable runs, each labelled with its spring force (U5). The learner may save an observation (text) with the current run to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.9; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Visualization policy (U7)

One experiential surface (the Experiment section); no Plant visit (YD-6). Policy **`2d-only`** (chapter plan 6.5 heading 8; master default). The governor is symmetric about its spindle and every length the model uses (r, h, L, a, b, r_f, the lift) lies in the plane of one front view; the turning is about the spindle, so a 3D view would add only the second pair of balls and the sense of rotation, which no objective, activity or assessment uses. No 3D dependency or asset is requested.

### 4.2 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D11"; `modelId` (`d11-governor`, `d11-sleeve-response` or `d11-hartnell-design`); `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D11-governor-rz-v1`; `parametersSI` (every key of 2.3, 2.4 or 2.5 for the run, including hidden effective values); `solverConfig` `{}`; `assumptions` (the Idealised row of 2.7, "g = 9.80665 m/s²" and, for A001, "throttle link illustrative"); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.8 as a Numeric with its status and, where not valid, its reason; omitted outputs absent, with their applicability note, not zero); for `d11-governor` `sampling` (coordinate "r", unit "m", start r_low, end r_high, intervals 50, endpoints included) and `cursor` (r and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV.** (1) The curve, one row per grid point plus the cursor row marked in `row`: `row,r_m,h_m,psi_rad,lift_m,spring_force_N,omega_rad_per_s,speed_rev_per_min,omega_rise_rad_per_s,omega_fall_rad_per_s,controlling_force_N,status,reason`; columns that do not apply to the governor type are empty and named in the companion JSON. (2) The A002 sequence, one row per committed speed step in commit order: `row,run_id,speed_rev_per_min,r_before_m,r_after_m,lift_m,state,omega_rise_rad_per_s,omega_fall_rad_per_s,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. The JSON record is the metadata companion. Values come from the model, never from the page.

**Print record:** objective, inputs, the front view at the run (or cursor), the graph with its points, the table, the learner's observation, results, assumptions, conclusion (the activity's observation sentence).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in d11 output; the chapter output prints six significant figures and is cited where it holds the number (finding 5.5-F9). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: the case's equilibrium speed for speeds, L or a for lengths, m_s g + S for forces, k for stiffness, 1 for ratios; where the expected value is an exact zero (an isochronous range), atol = 1 × 10⁻⁹ rev/min. Classes, states, statuses and codes are compared exactly. All inputs SI; rev/min for reading only. g = 9.80665 m/s² except F0.

| ID | Inputs (SI) | Expected (from the reference) | Source | Purpose |
|---|---|---|---|---|
| D11-F0 | Watt, h = 0.25 (arms 0.5, r = 0.433012701892219), **g = 9.81 stated as the case's given** | ω = 6.26418390534633 rad/s, 59.8185499783537 rev/min (starter: 6.26418, 59.819: correct); with g = 9.80665: 6.26311424133394 rad/s, 59.8083354394525 rev/min | ch:L479 to L481; d11:L185 to L187 | Starter hand-check, executed and correct; g stated |
| D11-F1 | Porter preset: m 1.5, m_s 12, L 0.25, travel 0.15 to 0.2, F 0; query r = 0.15, 0.175, 0.2 | h 0.2, 0.178535710713571, 0.15; ω 21.0071237917046, 22.234073866415, 24.2569371520808 (200.603255495588, 212.319765654617, 231.636687121387 rev/min); upper arm tension 91.93734375, 102.99042514525, 122.583125; F_c 99.29233125, 129.767935683014, 176.5197 | ch:L357 to L359; d11:L5 to L13 | Experiment preset; force-balance route |
| D11-F2 | F1 run outputs | lift 0.1; range 31.0334316257981 rev/min; mean 216.119971308487; sensitiveness 0.143593539448982; class `stable` (slopes 39.388357109446, 61.0347125744725, 107.808609564804 rad/s per m) | ch:L360, L361; d11:L14, L16 | Range, sensitiveness, class |
| D11-F3 | Watt, m 1.5, L 0.25, travel 0.15 to 0.2 | ω 7.00237459723486, 7.41135795547166, 8.08564571736028 rad/s (66.8677518318628, 70.7732552182055, 77.2122290404622 rev/min); Porter/Watt 3 | ch:L357 to L362; d11:L7, L10, L13, L15 | Watt; ratio property √((m + m_s)/m) |
| D11-F4 | F1 at lifts 0, 0.05, 0.1 (A001 loads 100, 50, 0 %) | r 0.15, 0.178535710713571, 0.2; 200.603255495588, 214.453900781705, 231.636687121387 rev/min | ch:L365 to L367; d11:L18 to L20 | Activity A001 (illustrative throttle) |
| D11-F5 | F1 with F = 20, query r = 0.15 | rise 22.5380992247941 rad/s (215.222993971296 rev/min), fall 19.3554277486532 (184.830720111371); band 30.3922738599249 rev/min; share 0.151940965875621; ω² differences 66.6666666666667 each | ch:L370, L371; d11:L23 to L28 | Plan's friction case; ω² symmetry |
| D11-F6 | as F5, r = 0.175 | rise 23.8544680338651 (227.793390145034 rev/min), fall 20.4859082350699 (195.6260135603); band 32.1673765847339; share 0.151940965875621 | d11:L29 to L34 | A002 start |
| D11-F7 | as F5, r = 0.2 | rise 248.51810701025, fall 213.424132021625 rev/min; band 35.093974988625; share 0.151940965875621 | d11:L35 to L40 | Property: share the same at every radius |
| D11-F8 | `d11-sleeve-response`, F1 with F = 20, from r₀ = 0.175, speeds in sequence 212, 227, 228, 240, 249, 220, 197, 196, 190, 184, 212 rev/min, each from the previous radius | states held, held, rose (r 0.17532935137074), rose (0.191393814411821), at-upper-stop (0.2), held, fell (0.177496465125818), fell (0.175691737350209), fell (0.163335937569628), at-lower-stop (0.15), held | d11:L42 to L52 | A002 path; hysteresis; stops |
| D11-F9 | `d11-sleeve-response`, F1, F = 0, from 0.175 at 212 rev/min; and at 190 and 240 rev/min | fell, r 0.174448423801134; at-lower-stop (0.15); at-upper-stop (0.2) | d11:L53, L54, L261, L262 | Friction off; stops without friction |
| D11-F10 | F1 with F = 140, r = 0.175; response from 0.175 at ω = 0 | rise 31.8924014785286 rad/s (304.550000542746 rev/min); `fallSpeed` `infeasible` `d11.friction-holds-sleeve` ((m + m_s) g = 132.389775 < 140); response `held-by-friction`, r 0.175 | d11:L55 to L60, L260 | Friction too large |
| D11-F11 | Hartnell preset: m 2, m_s 5, a 0.12, b 0.08, r_f 0.12, travel 0.1 to 0.14, k 20 000 | S₁* 1284.30008333333; lift 0.0266666666666667; spring increase 533.333333333333; ω_iso 47.1404520791032 rad/s (450.158158078553 rev/min) | ch:L375, L379; d11:L63, L64, L79 | Isochronous setting and lift |
| D11-F12 | F11 with S₁ = 1000; query 0.1, 0.12, 0.14 | 41.8137387708873, 42.7476431557387, 43.4024163159552 rad/s (399.291792872396, 408.209922825854, 414.462545928996 rev/min); C −284.300083333334; class `stable`; F_c 349.67775 and 527.455527777778 at the ends; range 15.1707530565994; sensitiveness 0.0372858302149146 | ch:L376; d11:L65 to L67 | Stable setting; moment and virtual-work routes |
| D11-F13 | F11 with S₁ = S₁* | 47.1404520791032 rad/s at every radius; class `isochronous`; range 0; sensitiveness 0; F_c 444.444444444444 and 622.222222222222 | ch:L377; d11:L68 to L70 | Isochronous state |
| D11-F14 | F11 with S₁ = 1500 | 50.8106493102906, 50.2175809833052, 49.7896358422271 rad/s (485.205959966493, 479.542574616635, 475.455999542151 rev/min); C 215.699916666666; class `unstable`; range −9.74996042434202; sensitiveness omitted | ch:L378; d11:L71 to L73 | Unstable state |
| D11-F15 | response, F13 setting, from 0.12 at ω_iso, ω_iso ± 1 rev/min | `neutral-balance` (r 0.12; equilibrium radius `underdetermined`); `at-upper-stop`; `at-lower-stop` | d11:L82 to L84 | Isochronous response states |
| D11-F16 | response, F14 setting, from 0.12 at its balance speed 479.542574616635 rev/min and ± 1 | `unstable-balance`; `at-upper-stop`; `at-lower-stop` | d11:L85 to L87 | Unstable response states |
| D11-F17 | response, F12 setting, from 0.12 at 408.209922825854, ±1 rev/min; at 380, 405, 430 rev/min | `in-balance`; rose r 0.12278748163634; fell r 0.117342643088395; `at-lower-stop`; fell r 0.11188859952804; `at-upper-stop` | d11:L88 to L93 | Stable response; inverse against bisection |
| D11-F18 | F13 setting with F = 10 | C + F = 10 (rise threshold falls with r: `riseClass` unstable), C − F = −10 (`fallClass` stable); rise 451.843097810856 and 451.362328285303, fall 448.466887885873 and 448.950758072889 rev/min at 100 and 140 mm | d11:L95, L259 | Friction changes the class |
| D11-F19 | P001: Porter m 2.5, m_s 20, L 0.3, travel 0.18 to 0.22 | h 0.24, 0.203960780543711; ω 19.1767926150334, 20.8021517335803 (183.124880239843, 198.645916520816 rev/min); lift 0.0720784389125772; range 15.521036280973; mean 190.88539838033; sensitiveness 0.0813107572012822; Watt 61.0416267466144 rev/min | ch:L382 to L384; d11:L98 to L105 | Worked case |
| D11-F20 | P002: F19 with F = 30 at r = 0.18 (and 0.22) | rise 195.177291268124, fall 170.221233983753 rev/min; band 24.9560572843706; share 0.136596376611908 (at 0.22: 211.71984853848, 184.648601499263) | ch:L387, L388; d11:L108 to L119 | Worked case |
| D11-F21 | P003 design: m 2.5, m_s 6, a 0.15, b 0.1, (0.12, 280 rev/min), (0.15, 300 rev/min); r_f 0.135 | S₁ 714.937085045406, S₂ 1051.49059512255; k 16827.6755038574; lift 0.02; S₁* 1287.37414030859; `stable`; speed at 0.135 291.28069699938 rev/min | d11:L122 to L125 | Worked case, new |
| D11-F22 | P004: Watt, L 0.3, ω = 75 and 80 rev/min | h 0.158979421690581, 0.139728007345237; r 0.254412152773661, 0.26547332062437; rise 0.0192514143453438 | ch:L391 to L393; d11:L128 to L130 | Practice case; Watt inverse by bisection |
| D11-F23 | P005: Porter m 4, m_s 30, L 0.35, r 0.2, F 40 | no friction 162.677577130781; rise 172.159199137374, fall 152.607989157385 rev/min; band 19.5512099799888; share 0.120401387114539 (closed ratio the same) | d11:L133 to L141 | Practice case, new |
| D11-F24 | P006 design: m 1.8, m_s 4, a 0.1, b 0.06, (0.09, 300), (0.12, 315); r_f 0.105 | S₁ 493.732037658825, S₂ 744.222597358473; k 13916.142205536; lift 0.018; S₁* 712.245079098944; `stable` | ch:L397 to L399; d11:L145 | Practice case |
| D11-F25 | P101: Watt L 0.2, r 0.12 | h 0.16; 7.82889280166742 rad/s; 74.7604192993157 rev/min; slips 66.8677518318628, 86.3258964143784 rejected by 3.6 | d11:L149 | Assessment answer |
| D11-F26 | P102: Porter m 3, m_s 25, L 0.25, travel 0.15 to 0.18 | 204.284356214022, 219.335275364386 rev/min; range 15.0509191503641; mean 211.809815789204; sensitiveness 0.0710586480342484 | d11:L150 to L154 | Assessment answer |
| D11-F27 | P103: Porter m 2, m_s 18, L 0.3, r 0.2, F 25 | rise 212.344326591468, fall 186.801674503358, no friction 199.981222409558 rev/min | d11:L155 to L160 | Assessment answer |
| D11-F28 | P104: Hartnell m 1.5, m_s 3, a 0.1, b 0.07, r_f 0.1, travel 0.1 to 0.12 `[New]`, k 0, S₁ 600, F 15, query 0.1 | rise 370.291943475882, fall 361.57003309688, no friction 365.956973042477 rev/min; slips 528.988490679832, 523.671888501084 rejected | d11:L161 to L163 | Assessment answer |
| D11-F29 | P105 design: m 2, m_s 8, a 0.12, b 0.09, (0.1, 360), (0.13, 380) | S₁ 679.532418003663, S₂ 1019.45621521333; k 15107.7243204297; lift 0.0225; slip 11330.7932403222 rejected | d11:L164, L165 | Assessment answer |
| D11-F30 | P106: Hartnell m 1.6, m_s 4, a 0.1, b 0.08, r_f 0.1, travel 0.09 to 0.11, k 15 000, S₁ 900, S₁*, 1200 | S₁* 1040.7734; `stable` (487.759035847539, 494.360402680889 rev/min), `isochronous` (523.036514819292), `unstable` (560.267583198131, 553.684540535878) | d11:L166 to L169, L263 | Assessment answer, classes |
| D11-F31 | F1 with r_high = 0.25; F11 with r_high = 0.25 | `infeasible` `d11.arm-too-short`; `infeasible` `d11.crank-too-short` ((r − r_f)/a = 1.08333333333333) | d11:L172, L173 | Arms at their limits |
| D11-F32 | design helper, P006 linkage with (0.09, 300) and (0.12, 250), (0.12, 260), (0.12, 300); and (0.09, 80), (0.12, 100) | k −2193.24542246431: `infeasible` `d11.design-stiffness-negative`; k 43.8649084492795, S₁* −36.8578949437389: valid, `unstable`; k 9869.60440108937, S₁ − S₁* ≈ 0: `isochronous`; S₁ −1.32731909981687: `infeasible` `d11.design-spring-pulls` | d11:L174 to L176, L257 | Design states |
| D11-F33 | F11 with S₁ = 1284 (not S₁*) | 450.107498367766, 450.115942048846, 450.121973152642 rev/min; range 0.0144747848759721; `stable` | d11:L256 | The A003 button must carry S₁* exactly (5.5-F17) |
| D11-F34 | grid of 2.11 on F1, Watt, F12, F14 | chord gaps at 25, 50, 100 intervals as listed (Porter 0.0134065397154295, 0.00342597411292413, 0.00086604922421264 rev/min) | d11:L179 to L182 | Sampling rule |
| D11-F35 | F1 with each of: m = 0; L = −0.25; r_low = 0.2, r_high = 0.15; F = −1; type `proell`; extra key `springStiffnessNPerM`; m = NaN; response with r₀ = 0.21 or ω = −1 | `invalid-input` with codes `mass-not-positive`, `length-not-positive`, `travel-order`, `value-negative`, `not-valid`, `not-valid`, `not-valid`, `radius-outside-travel`, `rate-negative` | by rule (2.3, 2.4, 2.9) | Invalid single-field and cross-field inputs |
| D11-F36 | F12 with the ball's weight included, balls above the fulcrum (reference route B only, not a model output) | 401.180146405743, 408.209922825854, 413.157967674629 rev/min: +0.472925706727523 %, 0, −0.314763847102828 % | d11:L74 to L77 | Property: size of the idealisation of 2.7 |

**Data form (Phase B).** `draft/fixtures.json` holds this table as data: for each fixture its inputs in SI, the expected outputs or state, the tolerance of this rule per value (atol written out, rtol 1 × 10⁻⁹; words, classes, states, statuses and codes exact) and the d11 output line each value is read from. It is written by `reference/make_fixtures.py`, which runs `d11_reference.py` in memory, stops unless that output equals the committed file line for line, and reads every value from its line; F31, F32 and F35 carry statuses and codes by rule (2.9).

Coverage of the template's categories: ordinary source-style cases F19 to F30 (new numbers, no source); independently derived nominal F0, F1, F11; limit and zero F13 (isochronous, range 0), F9 (F = 0), F10 (friction too large), F31 (arms at their limits); invalid single-field and cross-field F35, F31, F32; branch and event: none exist (2.9), the stops and the named balance states are tested in F8, F9, F15 to F17; symmetry and property F3 (Porter/Watt ratio), F5 to F7 (ω² symmetry, the share the same at every radius), F18 (class with friction), F36 (idealisation); grid convergence F34 (the drawing's chords; the model itself has no numerical method); exact and approximate agreement: not applicable (no short form in D11).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): `reference/d11_reference.py`, exit 0, 0.43 s, output byte-identical on a second run (263 lines; section 17, d11:L254 to L263, holds values appended after the first commit so that earlier line numbers stay). The chapter script was not re-run here; its committed output is cited. Largest relative disagreement between routes, per quantity (d11:L239 to L253): Porter speed², closed form against force balance with explicit arm tensions 2.6 × 10⁻¹⁶ and against virtual work with complex-step derivatives 3.7 × 10⁻¹⁶ (with friction 4.1 × 10⁻¹⁶ and 3.5 × 10⁻¹⁶); Watt speed², closed form against the ball's force balance 1.5 × 10⁻¹⁶; Watt radius at a speed, closed form against bisection 1.9 × 10⁻¹⁶; Hartnell speed², closed form against moments about the fulcrum at the crank's actual angle 3.0 × 10⁻¹⁶ and against virtual work 5.2 × 10⁻¹⁶; Hartnell design, closed form against a two-equation solve 7.6 × 10⁻¹⁷ (force) and 0 (stiffness; the second route shares the arithmetic of the first, so the design is checked instead by recovering the two stated speeds through routes A, B and V, 1.1 × 10⁻¹⁶); sleeve-response radius, closed inverse against bisection 6.0 × 10⁻¹⁶; ω² symmetry of the friction band 4.4 × 10⁻¹⁶; the ball-weight term 2.2 × 10⁻¹⁶. Section 15 of d11 output confirms that 46 of 46 cited chapter values print the same digits as this script (d11:L190 to L236). The chapter plan's own comparison (closed form against a central-difference virtual work, largest 2.6 × 10⁻¹⁰, plan appendix B) is matched here to rounding because complex-step derivatives have no truncation error.

**Executed for Phase B** (24 December 2026, same machine and Python): `d11_reference.py` re-run, output byte-identical to the committed file (263 lines); `make_fixtures.py` run twice, `draft/fixtures.json` byte-identical (37 fixtures), and `--check` reports a match; the file parses as JSON; every numeric answer in the answer tables of `draft/content.md` (43 of 43) and every number in its slip tables (12 of 12) is found in the d11 output or the cited chapter lines at the digits shown. These are checks of documents, not tests of an application.

**Property tests** (to be written in T2, not executed): Watt speed independent of m; Porter/Watt = √((m + m_s)/m) at every r; Porter class always `stable`; ω_rise² − ω₀² = ω₀² − ω_fall²; Porter band share independent of r; Hartnell class equals the sign test on C and equals the sign of the slope of ω(r); the isochronous run's speed constant over the grid; the response rule's result is a fixed point (responding again at the same speed from the new radius gives `held-by-friction`, `in-balance` or the same stop); the design helper's (S₁, k) put into `d11-governor` return the two stated speeds; scaling m and m_s together leaves Porter speeds unchanged.

**Sentence tests:** every number in an observation sentence equals the model value formatted to three significant figures (YS5); every class and state word is chosen from the model's output, never written into the content as a fixed answer; every speed carries rev/min or rad/s.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (X1 count with the YN5 exception, the graph's first point); A001 the three loads and their sentences; A002 the path of F8 by keyboard and by buttons, the friction switch, the band in More; A003 the three settings, the curves on one scale, the "Try a speed" card with its states; keyboard-only route; mobile route at 320 and 390 px with drawing and graph stacked; reduced motion (A003 curve drawn at once); save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right, including a class item and a device item.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C2, C3, C4 | A001 | P001; P004 | P101, P102 | F0 to F4, F9, F19, F22, F25, F26 |
| LO2 | C5 | A002 | P002; P005 | P103, P104 | F5 to F10, F20, F23, F27, F28 |
| LO3 | C6, C7 | A003 | P003; P006 | P105, P106 | F11 to F18, F21, F24, F29 to F33 |
| LO4 | C1, C8 | Overview question; A001 More | P007; P008 | P107, P108 | none (reasoning) |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, definition (sensitiveness as mean over range instead of range over mean, the dead band's share, FY-8, FY-9), sign rule or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, draft 1.0). The plan is not edited; each is for the plan's next draft or for faculty.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | Activity 2 measures the friction band "at the lowest position (r = 150 mm)", where the sleeve sits on its bottom stop. Speeding up, the sleeve starts to rise at 215.2 rev/min, as stated; but slowing down, the stop holds it below 184.8 rev/min too, so the observation "between 185 and 215 rev/min the sleeve does not move at all" cannot be seen there: it does not move below 185 either | 6.5 heading 7 activity 2, heading 5 | A002 starts at 175 mm (band 195.6 to 227.8 rev/min, d11:L31, L32); the plan's values kept as fixture F5 and as a More remark |
| 5.5-F2 | The plan states the dead band's share (0.152) as a property of r = 150 mm. For the Porter governor it is the same at every radius, because ω_rise/ω₀ = √(1 + F/((m + m_s) g)) (d11:L27, L33, L39) | 6.5 heading 5 | Taught in A002 More; property F7 |
| 5.5-F3 | Every plan number for D11 was reproduced independently: 46 of 46 chapter values agree at their printed digits (d11:L190 to L236), including the Porter formula with friction, the isochronous preload 1284.3 N, the three Hartnell curves, W1, W2, P1 and P2 | 6.5 headings 4, 5, 9 | No change to the numbers |
| 5.5-F4 | F01's draft lists D11 as a consumer of "the friction state of a body on a surface and the friction force in it". The D07–D12 plan (HY-07, YM6) has D11 apply rule FR1 in words with the friction force a given. The two drafts agree that D11 calls no F01 function; they differ on whether the force comes from F01 | HY-07, YM2, YM6; F01 SSOT 2.7 (`topics/F01-friction-inclined-plane`) | D11 follows YM6: F is a given input; for consolidation. Reconciled again at revision 0.3: not adopted as a model dependency, because the friction at the sleeve is a size the learner is given, not μN on a face whose normal force the model knows, and no F01 API exists |
| 5.5-F5 | Both Porter cases of the plan (preset and W1) have m_s = 8 m, so both show Porter/Watt = 3; a learner may take 3 as a constant | 6.5 headings 5, 9 | P005 (2.92), P102 (3.06), P103 (3.16) use other ratios (d11:L258) |
| 5.5-F6 | The Hartnell preset's fulcrum radius (120 mm) appears only in the chapter script's output (ch:L374), not in the plan's table; P2 gives none. The closed form does not need it, but the domain does (the crank must reach every radius) | 6.5 headings 5, 9 | r_f is an input (2.3); P006 uses r_f = 105 mm, P003 135 mm |
| 5.5-F7 | YM3 makes a Hartnell design `infeasible` when its stiffness is negative. A design with positive stiffness can still be unstable (300 rev/min at 90 mm and 260 at 120 mm: k = 43.9 N/m), a design with equal speeds is isochronous, and a design at low speeds can need a spring that pulls (d11:L174 to L176, L257) | YM3 | States in 2.9; fixture F32 |
| 5.5-F8 | The plan names no state for the isochronous governor at its own speed (any radius balances), for an unstable balance, for the stops, for friction too large to let the sleeve fall, or for friction that gives the rising and falling sleeve different classes | YM3; 6.5 heading 12 | Named in 2.9; fixtures F10, F15 to F18 |
| 5.5-F9 | The chapter output prints six significant figures, too few for the 1 × 10⁻⁹ relative fixture tolerance proposed here | appendix B | `reference/d11_reference.py` prints full precision and checks the cited values at their printed digits |
| 5.5-F10 | The plan names cases W1, W2, P1, P2; master L4 reserves `<topicId>-Pnnn` for problems, so "D11-P1" and "D11-P001" could be read as one ID | 6.5 heading 9; master L4 | P001 to P008 and P101 to P108, with the mapping table of 3.4 |
| 5.5-F11 | Master L2 asks for one worked and one practice case per distinct method. The plan's Hartnell design has only a practice case (P2), friction only a worked one (W2), and LO4 neither | 6.5 heading 9 | Added worked P003, practice P005, worked P007 and practice P008 |
| 5.5-F12 | Activity 1's sentence "the balls fly out" echoes misconception (e) of the plan's own list | 6.5 headings 3, 7 | "the balls move out" (3.3) |
| 5.5-F13 | YX1 says the Hartnell ball's weight is neglected but not by how much: with the balls above the fulcrum it changes the preset's speeds by +0.47 % to −0.31 % (d11:L74 to L77) | YX1 (4.6) | Stated in 2.7 and A003 More |
| 5.5-F14 | YX1 calls D11's equilibrium speeds exact. Those of activity 1 under load depend on the throttle link, which the plan itself calls illustrative | YX1; 6.5 heading 5 | A001 labelled illustrative (2.7) |
| 5.5-F15 | The plan's common controls include Play, but no D11 activity has a motion to play (master U8) | section 6 common list | No Play (3.3); A003's action draws the curve |
| 5.5-F16 | YN5 asks for the curve "drawn point by point" but gives no sampling or drawing rule | YN5 | 2.11: 50 intervals, chord gap 0.0034 rev/min (d11:L179) |
| 5.5-F17 | Activity 3's button "1284 N" stands for the isochronous preload 1284.30 N. Set to 1284 N exactly, the governor is very slightly stable (450.107 to 450.122 rev/min, d11:L256): the model would then call it stable while the screen shows one speed | 6.5 heading 7 activity 3 | The button carries S₁* exactly, labelled "1284 N (isochronous)"; fixture F33 |
| 5.5-F18 | The plan defines sensitiveness as range over mean, "the smaller, the more sensitive"; recalled usage varies (some texts call the governor more sensitive the larger mean over range is) | YQ9; FY-8 | Kept as the plan says; for FY-8 |
| 5.5-F19 | The controlling force appears only in the faculty item FY-8. It gives the stability rule a picture (a straight line for the Hartnell governor) | FY-8 | Computed output and More view (2.6 (8), A003), proposal pending FY-8 |
| 5.5-F20 | No model domain, export grid or learner tolerance is given for D11, though master S1 forbids unspecified ranges | 6.5 headings 5, 10 | Proposed in 2.3 to 2.5, 2.11 and 3.6 as `[New]` |
| 5.5-F21 | P1 gives no arm length, so only heights can be asked | 6.5 heading 9 | P004 adds 300 mm and asks the radii too |
| 5.5-F22 | LO4 is a reasoning objective with no number; it has no fixture and no Experiment activity of its own | 6.5 headings 2, 7, 10 | Assessed by choice items P107, P108; A001 More card |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F23 | The topic needs a second, static model (`d11-sleeve-response`) for A002 and the state cards, and a helper for design; three entries in one manifest | Accepted; for review at T2 |
| 5.5-F24 | The 50-minute effort, the domain bounds and the slider range are unmeasured proposals | Kept as `[New]` |
| 5.5-F25 | The assessment tolerance for differences of speeds (atol 1 rev/min) lets "twice the rise" pass as a dead band (18.96 against 19.55 rev/min, d11:L142); this file therefore does not use that slip | Accepted pending faculty review of 3.6 |
| 5.5-F26 | Correction (revision 0.3). Revision 0.2 said the flywheel evens the speed "inside each turn" or "within a turn". A four-stroke engine's ripple repeats once per cycle of two turns (D05), and D03 and D05 write "within a cycle" | Corrected to "cycle" in 1.3, 3.2 C1, P007, P008, P108 hint and 3.7 |
| 5.5-F27 | Reconciliation (revision 0.3). D03 names the governor only to exclude it and to carry one sentence of contrast in its Recap (D03 1.2, 3.7; chapter plan), which matches 2.10 item 5 and C1 here. F01's candidate consumption is 5.5-F4. D10 and D12 name D11 only in the queue and next-topic links. D01 5.5-F17 still says the D11 starter uses 9.81: D11 has used 9.80665 since revision 0.2 (F0 keeps 9.81 as its stated given) | Nothing further to adopt; D01's note is D01's to update |
| 5.5-F28 | Wave 1 (model). F0, F11, F22, F23, F25 and F27 state the data of a problem, not a full input set of `d11-governor`: they have no travel (F11 has no spring setting either). The model requires every input of 2.4 | None (a matter between 2.4 and 5.3) | The model test completes each with a travel that holds the stated radius; no checked value depends on it. F0's 9.81 check goes through the exported equation, not through a model input. No fixture or equation changed |
| 5.5-F29 | Wave 1 (model). 2.4 requires the two design speeds to be above zero, and 2.9 has no sentence for a design speed of 0 | None | `d11.out-of-range`, "Choose a {speed} above zero." A negative speed stays `d11.rate-negative` |
| 5.5-F30 | Audit repair. Weights, middle speeds, the pull on a ball, the Watt height and rise read from a speed, the controlling-force line and the steps of ω² were worked out in the lesson and view files | 2.6 | Now helpers in `model.ts`, tested against the fixtures; the model also uses the middle-speed helper. 2 does not list them. The controlling-force line may be read outside the travel, where it is no position the balls can take |
| 5.5-F31 | The throttle link of Activity 1 (the sleeve's lift in proportion to the load taken off) is a rule in `view.ts`, not in the model | 3.3 | Kept: it is an illustrative linkage and the screen says so |
| 5.5-F32 | Audit repair. The speed sketch shows a load that drops and stood beside two problems whose load rises | draft figure briefs | A second sketch with the load rising stands beside them |
| 5.5-F33 | The Overview lists the formal objectives of `topic.ts`, not the learner wording of the manuscript; the sentence of the Overview that repeated them is removed | 3.1 | The shared page prints them from the manifest |
| 5.5-F34 | Built in revision 0.6. Concept 4 shows the speed of the Porter preset from stop to stop; Concept 7 shows the three speed curves of Activity 3 on one scale, and the controlling-force plot under a More of its own | 3.2 | Built |
| 5.5-F35 | All eight assessment questions are on one page at once. The Recap has four recall prompts, not the manuscript's two, no printable sheet and no link to the next topic | 3.5, 3.7 | The shared pages of the wave; not built here |
| 5.5-F36 | Built in revision 0.6. P002 and P006 link to Activities 2 and 3, which keep their own governors (the link says so) and offer a way back. More in Activity 3 has the radius cursor of 2.11: the 50 grid intervals of the travel, a slider with arrow keys and buttons, and the exact query read at each place; the place is kept when the setting changes and returns to the inner stop on Reset this | 2.11, 3.4 | Built |
| 5.5-F37 | Symbols with a subscript that Unicode has no letter for (r_low, r_f) keep the underscore | 3 | The sleeve's mass is written mₛ |
| 5.5-F38 | What answers an open guess appears once the learner has guessed or carried out the action it is about; the guess stays optional. More waits in all three activities (a changed load; a speed set; the strongest setting run). In Activity 2 the line "The sleeve stays put: friction holds it." of the start is not shown before that, and the table calls the first row "start" | 2.9, 3.3, 4 | Departure recorded |
| 5.5-F39 | Each run record goes back into its own model (tested), so replay is not affected and the adapter is unchanged. 4.1 gives `solverConfig` `{}`; the record carries `method: "closed form"`, the name of the method | 4.1 |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (D11 after D10, before D12; YD-12): `topic.ts` (`2d-only`, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` or `model/` (section 2: the two models and the helper), `Lab.tsx`, original assets D11-FIG1 to D11-FIG6 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the solved-problem and assessment pages (exist for Chapter 2); the governor drawing is topic-local. None changes a master contract as far as this file can tell. No dependency is added. At revision 0.3 nothing was implemented. Since then wave 1 and the screens added `topic.ts`, `model.ts`, `run.ts`, `view.ts`, the six screens and their tests; none of it is reviewed, and 5.5 records what differs from this file. Revision 0.3 added the Phase B drafts `draft/content.md` (the learner manuscript of section 3) and `draft/fixtures.json` (section 5.1 as data, from `reference/make_fixtures.py`); neither is reviewed.

**Phase B record.** Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", relayed by the coordinating session, and taken as the owner's go-ahead for Phase B. It is not an item-by-item scope review, a source check or a faculty approval: T0 source intake and every gate below stay BLOCKED.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or rerun the scripts (FY-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, FY-1); FY-8, FY-9, FY-14; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | Unit, drawing and browser tests of the draft exist and are run by the authoring sessions; no independent or CI run |
| Integrated browser/UX/accessibility | BLOCKED | Only the specs of the authoring sessions, in Chromium, on a local preview; no review |
| Performance/security/export | BLOCKED | Not measured; export is not built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions YD-1 to YD-13 |

Record of revision 0.2: baseline `8a9f556` (branch `claude/dynamics-d07-d12-plan-254d22`), branch `claude/content-d11`, master revision 0.11. Record of revision 0.3: baseline `eed47aa` (`integration/wave1-2026-12-22`), branch `claude/phase-b-governors`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D11.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions YD-1 to YD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| YD-1 Chapter placement | One folder `chapters/CH06-dynamics/`; split decided at consolidation | Header and 1.1 cite the plan by that path; no chapter number is shown | Change the path in the header, 1.1 and 5.5 |
| YD-4 Value of g | 9.80665 m/s² in models; a case may give 9.81 as a given | Header note, 2.3, every case of 3.4 and 3.5, F1 to F36; F0 keeps 9.81 as its given; 3.6 accepts 9.81 within its rtol | Re-run the script with the new g and replace every speed, force and stiffness (all depend on g) |
| YD-6 Plant visit | None | 3.3, 4.1, 6 | Add a station section to 3 and 4 and a second surface policy |
| YD-7 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 clutter budget, five controls, with the YN5 exception of the curve on entry | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default) and add an Explore parameter panel to 4 |
| YD-8 D11 scope | Watt, Porter (equal arms, pivots on the axis) and Hartnell in; Proell, Hartung, Wilson-Hartnell, Pickering and inertia governors out | 1.2 exclusions, 2.3 (`governorType` values), 2.6, 2.10 | Add a type to 2.3 with its own derivation in 2.6, states in 2.9 and fixtures; L1 allows at most four objectives, so new types join LO1 or LO3 |
| YD-11 Label prefixes | Y… labels renamed at consolidation | Header and every citation of YN, YC, YS, YQ, YX, YM, YE, YD, FY | Rename the citations |
| YD-12 Queue | Master Q3's place: D11 after D10, before D12 | 6 | None needed here |

YD-2, YD-3, YD-5, YD-9, YD-10 and YD-13 are not used by D11. Plan rules applied as working decisions: YC5 (governor frame, made complete as `D11-governor-rz-v1`), YS1 to YS5 (units, symbols m, m_s, F, S, k, h; g; three significant figures), YQ9 (governor terms), YX1 (exact, approximate, idealised; plus "illustrative" for A001), YM6 (F01's rule in words), YN5 (stage on entry). Proposals of this file that are not plan decisions and await faculty: the frame details of 2.2; the sleeve response rule (12) and its states; the controlling-force output and view (5.5-F19); A002 starting at 175 mm (5.5-F1); model domain bounds (2.3 to 2.5); the sampling rule (2.11); marking tolerances (3.6); the assessment items and wording (3.5); the new cases P003, P005, P007, P008.

## Change log

**Revision 0.5 (28 December 2026):** repairs after an independent audit of the lesson screens: model helpers for the figures the pages derive, worked steps with their substitutions and closing sentences, problem ids D11-P001 to P008 and P101 to P108, a second speed sketch, findings 5.5-F30 to F37, section 6. No equation or fixture changed.

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.5, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (selected ideal equilibrium governor models; Watt h = g/ω² with Porter and spring geometry derived separately; equilibrium is not dynamic stability; friction, preload and travel as critical boundaries; M01 and F01 prerequisites; `2d-only`; the governor-against-flywheel task) and its hand-check as fixture D11-F0, executed and correct with its stated g = 9.81. New: four objectives with mapping; declared frame; derivation of the three governors with friction, spring, classes and design; input, output and state tables with ranges and sentences; the sleeve response rule; ownership statement; sampling policy; six-section design; three activities with task contracts; eight worked and practice cases (four new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 37 fixtures; findings; working decisions. Added `reference/d11_reference.py` and its output. Proell is not covered (YD-8). No owner decision was taken; YD-1 to YD-13 remain open.

**Revision 0.3 (24 December 2026):** Phase B of `docs/PARALLEL_AUTHORING.md`, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval; T0 and all gates BLOCKED). Added `draft/content.md`, the learner manuscript of section 3 with block markers carrying the stable IDs, and `draft/fixtures.json`, the fixtures of 5.1 as data, generated by the new `reference/make_fixtures.py` from the d11 output. Section 3 now points to the content blocks; 5.1 and 5.2 record the data form and the Phase B checks; 6 records Phase B. Corrected "within a turn" to "within a cycle" (5.5-F26). Reconciled with the other specifications (5.5-F4, 5.5-F27). No model change: `d11_reference.py` and its output are unchanged.

**Revision 0.4 (24 December 2026):** Repairs from an independent audit of the lesson manuscript. The interpretation of P004 gave the reason the wrong way round: the movement of a Watt governor vanishes at high speed, not at low speed (3.4; two values added to the reference output as section 18, earlier lines unchanged). C3 states when the Porter formula holds. P005 asks for the height and the share it grades. P007 says more fuel, not throttle, for a diesel. No model, equation or earlier reference value changed. 1.3 no longer sends the centrifugal clutch to F04, which leaves it out (F04 1.2 and 5.5-F22; `TOPICS.md` has no other entry for it); the learner manuscript never mentioned it.

**Revision 0.6 (29 December 2026):** built the figures of Concepts 4 and 7 (5.5-F34), and the links from P002 and P006 and the radius cursor of Activity 3 (5.5-F36). The learner sentences are added to `draft/content.md`. No model, equation, tolerance, fixture or reference value changed.
