# D09 — Reciprocating mass balance

Revision 0.10 | 30 December 2026 | Status: **draft (Phase B drafted on the owner's instruction of 24 December 2026: the learner manuscript `draft/content.md` and the fixture data `draft/fixtures.json` of `docs/PARALLEL_AUTHORING.md`; repaired after an independent audit of the drafts; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `a722512` (branch `claude/content-d08`: the D07 to D12 plan `8a9f556` plus the D07 and D08 specifications revision 0.2, both unreviewed); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D09. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (YN, YC, YS, YQ, YP, YX, YM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Upstream specifications are cited as **D01 *n*** (`topics/D01-slider-crank-forces-torque/SSOT.md` revision 0.3, read on 24 December 2026 from branch `claude/phase-b-engine` at commit `36ac4c0`, unreviewed), **K06 *n*** (`topics/K06-slider-crank-acceleration/SSOT.md` revision 0.2), **M04** (`topics/M04-single-slider-crank-inversions/SSOT.md` revision 0.3-authoring), **D07 *n*** and **D08 *n*** (revision 0.4 of each, unreviewed). Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_d07_d12_reference_output.txt`) or by the topic-local script `reference/d09_reference.py` (output cited as **d09:L*n***, line *n* of `reference/d09_reference_output.txt`); the few numbers added in revision 0.3 come from `reference/d09_extra.py` (**d09x:L*n***, line *n* of `reference/d09_extra_output.txt`); the numbers added in revision 0.4 are appended to the d09 output (its sections 12 to 14, from line 664; no earlier line moved); the numbers of the written lesson pages that no fixture holds were added in revision 0.6 as section 5 of the d09x output and copied into the `written` block of `draft/fixtures.json`. Neither of the first two shares code with the application, with the other or with any other topic script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FY-1, FY-4, FY-5). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D09 Reciprocating mass balance; family Dynamics and vibrations, D subgroup (master A3). Chapter number and name wait on YD-1; no display number is used here |
| Prerequisites | M04, K06, D07 (starter, plan YM2), **D01** (added on the plan's recommendation for YD-2) and **D08** (added in revision 0.3 as a candidate edge; section 7, 5.5-F8). D09 **consumes**, without re-deriving them: the in-line slider-crank frame and pose (M04, through D01 and K06); the exact piston acceleration and its short form (K06 2.4); the inertia force of the reciprocating parts F_I = −m_R a (D01 2.4.4, its set E2); the arrow sum of directed quantities (D07 2.7 item 1); the arm-weighted arrow sum, the couple (D08 2.7 item 1, revision 0.3). Every edge is a candidate: no upstream API is frozen; the one upstream function D09 names, D01's `d01InertiaForceAt` (2.7), is a candidate too |
| Required prior skills (not edges) | D07's objectives; the inertia force of D01; the moment of a force about a line |
| Model ownership | D09 owns model `d09-reciprocating-balance`, the chapter plan's sets YE3 (primary and secondary split of one cylinder's force; counterweight residual) and YE4 (in-line engine force and couple phasors) (2.7). Candidate consumers: none proposed |
| Duration | 45 minutes estimated `[New]` (plan section 6, common list), to be replaced by a measured figure |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c7` (D09-C1 to D09-C7); Experiment activities D09-A001 to D09-A003; worked and practice problems D09-P001 to D09-P008; assessment items D09-P101 to D09-P106; manuscript blocks D09-intro, D09-concepts (words and symbols), D09-solve, D09-assessment and D09-summary; figures D09-FIG1 to D09-FIG6; fixtures D09-F0 to D09-F42 |

### 1.2 Objectives

The three objectives are the plan's (6.3 heading 2), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Split the shaking force of one cylinder into its primary (once a turn) and secondary (twice a turn) parts, and say how far the two together are from the exact force | C1, C2, C3, C7 | D09-A001 | P001 steps 1 to 3 (worked); P005 (practice) | P101, P102 | F0 to F2, F9 to F11, F17, F18, F20, F21, F27, F31, F35, F36 |
| LO2 | Choose a counterweight share and find the force left along and across the line of stroke, the largest left in any direction, and what the counterweight does not touch | C4 | D09-A002 | P001 steps 4 to 6, P002 (worked); P006 (practice) | P103, P104 | F3, F4, F16, F27, F28, F32, F37, F38 |
| LO3 | Find the primary and secondary forces and couples of an in-line engine from its crank angles and cylinder spacing, say which are balanced, and compare an engine before and after its cranks are rearranged | C5, C6 | D09-A003 | P003, P004 (worked); P007 (practice, with the comparison of two crank arrangements), P008 (practice) | P105, P106 | F5 to F8, F12 to F15, F19, F29, F30, F33, F34, F39, F40, F42 |

Excluded content, and why (YD-10 adopted, section 7; all pending faculty review FY-4): V-engines, radial engines and the **direct and reverse crank** method (out by YD-10; the c = ½ result that the primary left turns the other way at constant size, d09:L59, L60, is stated in Concepts (C4) and in the Experiment's More as an observation only, without the method); locomotive hammer blow and two-cylinder locomotive partial balance; a counterweight on more than one cylinder (2.2); cylinders that differ from each other; the connecting rod's mass (plan YX1, D01 1.2) and the rotating masses of crank and rod (balanced by D07 and D08's rule, not repeated); the gas force (it adds no net force on the frame, only the torque reaction of D01; C7); the engine as a vibrating mass on its mounts (V-part topics; no edge proposed); firing order and torque smoothness (D02 to D05).

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A single-cylinder engine on a test stand shakes along its cylinder. A four-cylinder car engine is smooth once a turn but buzzes twice a turn." `[New]` (plan 6.3 heading 1; FY-14) |
| Driving question | "Why can a rotating counterweight never fully balance a piston?" |
| Weak-learner scaffolds | One engine met throughout (the D01 rig: crank 40 mm, rod 140 mm, 0.8 kg, 100 rad/s), so the forces are ones the learner has already seen in D01; one curve plot with a fixed vertical scale on which the exact force, the primary, the secondary and their sum are drawn in the same place every time (YP4); the words "once a turn" and "twice a turn" always beside "primary" and "secondary"; "along the stroke" and "across the stroke" always in words (YC7); for engines, a table with one row per cylinder (α, 2α, z, and their cosines and sines) filled before any sum; hint ladders of two rungs |
| Transfer goal | The phasor idea of D07 and D08 carried to a force that does not rotate: a reciprocating force is a rotating phasor seen along one line, so cranks spread round the shaft can cancel it while a counterweight can only move it. D02 to D05 meet the same engines for torque; the V part meets the left-over force as the forcing of a mount |

Likely misconceptions `[Memory]` (plan 6.3 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | A counterweight can balance a piston completely | C4, D09-A002, P001, P002, P104 |
| M-b | The secondary force is always negligible | C2, D09-A002 (it is untouched and reaches 91 N of 411 N), D09-A003 (four cylinders: 366 N), P007 |
| M-c | Primary plus secondary is the exact force | C3, D09-A001, P102; and C5: an engine whose primary and secondary all cancel still shakes a little (six cylinders, 0.29 N) |
| M-d | If the forces of an engine balance, so do its couples | C6, D09-A003 (two and three cylinders), P004, P008, P105 |
| M-e | The gas force shakes the frame along the stroke | C7 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.3, FY-1). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/d09_reference.py`.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d09-reciprocating-balance`, version 0.1.0 (draft), owner D09, candidate dependencies D01, K06, M04, D07, D08 (2.7). Swept model (master S2) with query coordinate the crank angle θ of cylinder 1. **Exact for this model** (YX1) where marked "exact"; every short-form quantity is labelled **approximate** (or, for the primary, "equal to the exact once-a-turn part", 2.4) and is never shown as the exact force |
| Geometry | Convention `D-xy-ccw-v1` (D01 2.1, plan YC3) with the plan's third axis: O at the crank centre; +x along the line of stroke from the shaft toward the piston; θ counter-clockwise from +x, θ = 0 the extended stop, 180° the folded stop; ω ≥ 0 counter-clockwise; +z = x × y along the crankshaft. In an in-line engine every cylinder's line of stroke is parallel to +x; cylinder i sits in the plane z_i, cylinder 1 has the most negative z, and α_i is the crank angle of cylinder i when crank 1 is at θ = 0, so cylinder i's crank is at θ + α_i. Couples are taken about +y through the plane z = 0 (YC3). Figure D09-FIG1 |
| Assumptions | `Idealised` (YX1): identical cylinders, each with one reciprocating mass m_R at the piston pin (D01's mass model, massless rod); rigid parts; frictionless guides; steady crank speed; the crank and rod's rotating masses balanced separately (D07, D08); the gas force left out because it pushes the piston and the cylinder head equally (C7). The **shaking force** is the force of the moving parts on the engine block (the frame): along the stroke it is the inertia force F_I = −m_R a of D01, positive away from the shaft. A counterweight (one cylinder only) is a point mass opposite the crank whose own outward pull reaches the frame through the main bearing. Every number is a property of that model, not a measurement |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5 |
| Outputs | Table 2.5, with per-quantity validity and the exact or approximate label |
| Method | Closed forms for the short-form amplitudes P and S, the counterweight residuals and the engine phasor sums Σ e^{ikα_i} and Σ z_i e^{ikα_i} (component sums with compensated summation, D07 2.1). The exact force at an angle is D01's F_I (consumed). The **exact harmonic amplitudes** H_k of one cylinder are the Fourier coefficients of D01's F_I over one turn, computed once per run by the trapezoid rule, starting on the 360 export angles and doubling the number of points until H_1 to H_8 change by no more than 1 × 10⁻¹² of P (at most 2¹⁷ points). 360 points are exact to rounding down to n = 1.01 (d09x:L5 to L7; 3.8 × 10⁻¹⁶ of P against the series at n = 1.25, d09:L235); a rod only just longer than the crank needs more (720 points at n = 1.002, 2880 at n = 1.0001, d09x:L8, L9), and one longer by about a part in 10⁹ does not converge (d09x:L10), where the harmonics are omitted (2.6); the runtime model, which takes the force from D01, already stops converging near n − 1 = 1 × 10⁻⁶ (5.5-F30). The largest exact force and couple over a turn are found on a grid of 3600 angles and refined by golden section (at most 200 iterations), once per run, cached. No time stepping |
| Boundary | 2.6: invalid inputs with their own sentences; the balanced-order states; no reciprocating mass; the engine at rest; the poor-short-form diagnostic. No `singular` state exists in the domain (l > r), and no events |
| Sampling | 2.8: θ in radians, 0 ≤ θ ≤ 2π inclusive, 2π identical to 0; curves and export every 1° (361 rows) |
| Verification | Independent references `ch06_d07_d12_reference.py` and `reference/d09_reference.py` (routes closed, fd, series, trap, phasor, comp, samples). Fixtures 5.1; tolerance 5.1 header; largest disagreements 5.2 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds taken from D01 2.2 are marked `[Repo]`; bounds marked `[New]` are proposals of this file, test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive unless stated | Default (preset) |
|---|---|---|---|---|---|
| `crankRadiusM` | r | crank radius, every cylinder | m (mm) | 0.020 to 0.120 `[Repo]` (D01, M04) | 0.040 |
| `rodLengthM` | l | rod length, pin to pin | m (mm) | 0.040 to 0.300 and l > r `[Repo]` | 0.140 (n = l/r = 3.5) |
| `reciprocatingMassKg` | m_R | reciprocating mass of each cylinder | kg | 0 to 50 `[Repo]` (D01) | 0.8 |
| `crankSpeedRadS` | ω | steady crank speed, counter-clockwise | rad/s (rev/min with rad/s beside, YS1) | 0 to 1000 `[Repo]` (D01; 0 is valid) | 100 (954.93 rev/min, d09:L9) |
| `cylinders` | — | the cylinders, in order along +z | list | 1 to 8 entries `[New]` | one cylinder |
| `cylinders[i].crankAngleRad` | α_i | crank angle of cylinder i when crank 1 is at θ = 0 | rad (degrees) | 0 ≤ α < 2π | 0 |
| `cylinders[i].axialM` | z_i | the plane of cylinder i, measured from the engine's centre plane | m (mm) | −3 ≤ z ≤ 3 `[New]` (as D08); z_1 < z_2 < … strictly; with one cylinder not an input (taken as 0; supplying it is refused as an unknown key) | 0 |
| `counterweight.share` | c | share of m_R r carried by a counterweight opposite the crank | — | 0 ≤ c ≤ 1 `[New]`; only with one cylinder | absent (A002 sets 0, ½, ⅔, 1) |
| `counterweight.radiusM` | r_c | radius of the counterweight, to report its mass | m (mm) | 0 < r_c ≤ 2 `[New]`; optional | absent |

Cross-field constraints: l − r > 1 × 10⁻⁹ m (l > r with D01's clearance, 5.5-F28); the z_i strictly increasing (cylinders in order along the shaft, YC3); a counterweight only with one cylinder. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. 1 rev/min = π/30 rad/s. No gravity value is used (YD-4 not relied on): the weight of the parts is steady and does not shake the frame.

### 2.3 Natural scales and the zero rules

Scales of a run: P = m_R r ω² (N), the primary amplitude of one cylinder; N the number of cylinders; Z = Σ |z_i| (m).

**Zero rules** `[New]`, the factor of D07 2.3: the crank arrangement **balances the force of order k** when |Σ e^{ikα_i}| ≤ 1 × 10⁻¹² × N (N the number of cylinders, not newtons), and **balances the couple of order k** when |Σ z_i e^{ikα_i}| ≤ 1 × 10⁻¹² Z (always, when Z = 0). These rules read the crank angles and spacing only: whether an arrangement balances an order does not depend on m_R or ω. A run with m_R = 0 or ω = 0 has every force exactly zero, which is reported as its own state (2.6), not as balance. Rounding of the phasor sums is at most 3.0 × 10⁻¹⁶ of the scale over 3190 comparisons (d09:L585), four orders below the limit. Display rule as D07: a value below 1 × 10⁻⁹ of its natural scale shows as "0" with the word "balanced"; the export keeps the computed value.

### 2.4 Derivation `[Memory]` (signed, SI)

**The force of one cylinder (consumed).** D01 2.4.4 gives the inertia force of the reciprocating parts F_I = −m_R a, positive away from the shaft, with a from K06 2.4 (exact): a = −r ω² [cos θ + (n² cos 2θ + sin⁴θ)/(n² − sin²θ)^{3/2}], n = l/r. The moving parts push the frame with exactly F_I along the stroke: the frame is what holds the piston's guide and the crank's bearing, so it takes the reaction to everything that speeds up and slows down the piston (C1). D09 re-derives neither a nor F_I.

**The harmonic (short) form.** K06's short acceleration a ≈ −r ω² (cos θ + cos 2θ/n) gives

  F_I ≈ P cos θ + S cos 2θ, with P = m_R r ω², S = P/n.  (1)

P cos θ is the **primary** force (once a turn), S cos 2θ the **secondary** force (twice a turn) (YQ6).

**The exact harmonics.** The exact F_I is an even, 2π-periodic function of θ whose non-crank part depends on θ only through sin²θ and cos 2θ, so

  F_I = H_1 cos θ + H_2 cos 2θ + H_4 cos 4θ + H_6 cos 6θ + …,  (2)

with no 3rd, 5th or other odd harmonic beyond the first (trapezoid route: below 3 × 10⁻¹⁴ N on the preset, d09:L16), and with **H_1 = P exactly**: the primary is the exact once-a-turn part (3.7 × 10⁻¹⁶ relative over 100 random cylinders, d09:L577). The secondary of the short form is only approximately the exact twice-a-turn part: H_2 = 93.369 N against S = 91.429 N on the preset (d09:L15), and H_2 = 2.5402504 N against S = 2.5 N on the starter's case (d09:L176). Labels on screen: "primary (once a turn)", "secondary (twice a turn, short form, approximate)", "exact twice-a-turn part", "exact force". The largest gap between the exact force and P cos θ + S cos 2θ over a turn is at 90° and 270° for every case of this file: 3.977 N, 1.243 % of P, on the preset (d09:L17); it grows as the rod gets shorter: 3.64 %, 1.24 %, 0.41 % of P for n = 2.5, 3.5, 5 (d09:L241 to L243), and 53 % for n = 1.25 (d09:L202).

**Counterweight on one cylinder.** A mass opposite the crank with m_c r_c = c m_R r pulls the frame outward with c P toward the angle θ + 180°: components (−c P cos θ, −c P sin θ). The force left is

  along the stroke F_I − c P cos θ ≈ (1 − c) P cos θ + S cos 2θ,  across the stroke −c P sin θ.  (3)

The primary left is the vector ((1 − c) P cos θ, −c P sin θ). Its largest along the stroke over a turn is (1 − c) P, across c P, and in any direction max(1 − c, c) P, which is smallest, P/2, at c = ½ (YQ7). At c = ½ its size is P/2 at every angle and it turns the opposite way to the crank (d09:L59, L60). The counterweight does nothing to the secondary or to any higher harmonic (d09:L62 to L66): it is a rotating force and can only cancel a rotating one.

**In-line engine.** Cylinder i has crank angle θ + α_i. Its force along the stroke acts in the plane z_i. The total force and the couple about +y through z = 0 (moment of a force F along +x at (x, 0, z) is z F about +y) are

  F_x(θ) = Σ F_I(θ + α_i),  M_y(θ) = Σ z_i F_I(θ + α_i).  (4)

Each harmonic of (2) adds as a phasor: the part of order k is Re(e^{ikθ} Σ e^{ikα_i}) times H_k, so

  force of order k: |H_k| |Σ e^{ikα_i}|, couple of order k: |H_k| |Σ z_i e^{ikα_i}|.  (5)

H_k is signed (H_4 is negative); an amplitude is a size.

With the short form the **primary force** is P |Σ e^{iα_i}| and the **primary couple** P |Σ z_i e^{iα_i}|; the **secondary force** S |Σ e^{2iα_i}| and **secondary couple** S |Σ z_i e^{2iα_i}| (plan 6.3 heading 4). The primary is drawn as phasors at α_i, the secondary as phasors at 2α_i (the "secondary crank" turning twice as fast). The amplitudes do not change when every α_i is turned by the same angle (F13, d09:L185) or when the engine is turned end for end (F14, d09:L186). A couple of an order whose force is not zero depends on the plane it is taken about, by D08's rule U_z(z′) = U_z(z) − U (z′ − z) (D08 2.4 (2); F15: 27.2 N·m about the centre plane against 38.4 N·m about either cylinder's plane, d09:L187 to L189); a couple of an order whose force is zero is the same about every plane (d09:L190).

**Exactly balanced?** An arrangement that balances the primary and secondary forces and couples can still leave a higher harmonic: the six-cylinder 0, 240, 120, 120, 240, 0° has Σ e^{6iα_i} = 6, so its exact force keeps 6 H_6 cos 6θ, 0.286 N on the preset cylinder (d09:L138, L140); the eight-cylinder 0, 180, 90, 270, 270, 90, 180, 0° keeps a 4th-order force of 15.9 N (d09:L229, L231). D09 reports these as the "exact force left" without naming the higher orders as taught content.

### 2.5 Outputs

| Output | Definition | Unit (display, YS5) | Label and validity |
|---|---|---|---|
| `rodToCrankRatio` | n = l/r | — | exact |
| `primaryAmplitude` P, `secondaryAmplitude` S | (1) | N (3 s.f.) | P: "equal to the exact once-a-turn part"; S: approximate |
| `exactHarmonics` | H_1, H_2, H_4, H_6, H_8 of (2), signed | N | exact (to the trapezoid's rounding); omitted with `d09.harmonics-not-converged` (2.6) |
| `stopForces` | F_I at 0° and 180° (D01) | N | exact |
| `shortFormLargestError` | largest \|F_I − (P cos θ + S cos 2θ)\| over a turn, its angle and its share of P | N, degrees, % | exact measure of an approximation; diagnostic `d09.short-form-poor` when above 5 % of P `[New]` |
| `counterweight` | m_c r_c = c m_R r; m_c = c m_R r / r_c when r_c is given | kg·m (kg·mm); kg | valid; omitted without a counterweight |
| `bestShare` | the c at which the largest once-a-turn force left is least, where (1 − c) P = c P: ½ | — | exact; with a counterweight |
| `primaryLeftLargest` | (1 − c) P along, c P across, max(1 − c, c) P in any direction | N | primary only; labelled "once-a-turn part" |
| `exactLeftLargest` | largest of F_I − c P cos θ along, of c P sin θ across, and of the size of both, over a turn, with angles | N | exact |
| `forcePhasor[k]`, `couplePhasor[k]` (k = 1, 2) | Σ e^{ikα_i}, Σ z_i e^{ikα_i}: components, size, angle | —, m (mm) | angle `underdetermined` when balanced, reason "these parts cancel, so there is nothing to point anywhere" |
| `primaryForce`, `primaryCouple`, `secondaryForce`, `secondaryCouple` | short-form amplitudes of (5) | N, N·m (3 s.f.) | primary: equal to the exact once-a-turn part; secondary: approximate. Couples are about the centre plane z = 0, and the screen says so whenever the force of that order is not zero |
| `exactOrderAmplitudes` | \|H_k\| \|Σ e^{ikα_i}\| and \|H_k\| \|Σ z_i e^{ikα_i}\| for k = 1, 2, 4, 6, 8 | N, N·m | exact |
| `exactLargestForce`, `exactLargestCouple` | largest \|F_x\| and \|M_y\| of (4) over a turn, with angles | N, N·m | exact; angle `underdetermined` when zero |
| `primaryForceBalanced`, `primaryCoupleBalanced`, `secondaryForceBalanced`, `secondaryCoupleBalanced` | zero rules of 2.3 | boolean | valid |
| `orderState[k]` (k = 1, 2) | `fully-balanced` when force and couple of the order are balanced; `force-balanced-only`, `couple-balanced-only`, `unbalanced` otherwise | enumeration | valid |
| `balanceState` | `primary-and-secondary-balanced`, `primary-balanced-only`, `secondary-balanced-only`, `neither-balanced` (from the two `orderState`s being `fully-balanced`) | enumeration | valid |
| `motionState` | `running`; `no-reciprocating-mass` (m_R = 0); `at-rest` (ω = 0, m_R > 0) | enumeration | valid |
| query `cylinders[i]` | crank angle θ + α_i; exact F_I; primary P cos(θ + α_i); secondary S cos 2(θ + α_i); `shortFormMiss`: exact less short, its size as a share of P, and it as a share of the exact force | rad; N; % | as labelled; a share is `underdetermined` when what it is a share of is zero |
| query `engine` | F_x exact, primary, secondary and short sum; M_y exact, primary, secondary | N, N·m | as labelled |
| query `counterweightLeft` | along (exact, primary and `alongShort`, the short form) and across | N | one cylinder with a counterweight |

Where a largest value over a turn is reached at more than one angle (at 90° and 270°, for example), the output reports the smallest such angle in [0, 2π), taking as equal the values within 1 × 10⁻⁹ of P (revision 0.3). For a largest couple the band is 1 × 10⁻⁹ of P times the largest |z_i| (revision 0.5). A largest value has no angle (`underdetermined`) when it is no more than 1 × 10⁻¹² of its natural scale: P for one cylinder, N P for the engine's force, Z P for its couple. When P = 0 the share of P in `shortFormLargestError` is `underdetermined` and `d09.short-form-poor` is not raised.

Learner sentences give sizes with directions in words ("along the stroke", "across it", "twice a turn"); signed values and phasor angles appear only in More and in Solved problems (YC7).

### 2.6 Invalid, boundary and degenerate states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Rod not longer than crank | l − r ≤ 1 × 10⁻⁹ m | `invalid-input`, `d09.rod-not-longer-than-crank` (D01's rule) | "The rod must be longer than the crank, or the crank cannot turn all the way round." |
| Outside the range | any value outside 2.2 | `invalid-input`, `d09.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." (angles: "Give the angle from 0° up to, but not including, 360°.") |
| Negative speed | ω < 0 | `invalid-input`, `d09.speed-negative` | "Give the speed as a size. In this topic the crank turns counter-clockwise." |
| Too many or no cylinders | 0, or more than 8 | `invalid-input`, `d09.cylinder-count` | "Give from one to eight cylinders." |
| Cylinders out of order | z_i not strictly increasing | `invalid-input`, `d09.cylinder-order` | "List the cylinders in order along the shaft, from cylinder 1 at the left end, each at its own place." |
| Counterweight on an engine | c given with more than one cylinder | `invalid-input`, `d09.counterweight-one-cylinder-only` | "In this topic a counterweight is used on a single-cylinder engine only." |
| Not a number, missing or unknown key | non-finite, absent or extra key | `invalid-input`, `d09.not-valid` | "Enter a number for {quantity}." |
| **No reciprocating mass** | m_R = 0 | run `valid`; `motionState` `no-reciprocating-mass`; every force and couple exactly 0 (d09:L182); balance flags still reported | "There is no piston mass to speed up and slow down, so nothing shakes the engine, whatever its cranks." |
| At rest | ω = 0, m_R > 0 | run `valid`; `motionState` `at-rest`; every force 0 (d09:L183) | "At rest the piston is not speeding up or slowing down, so it does not shake the engine. Run the engine to see the shake." |
| **An order fully balanced** | `orderState[k]` = `fully-balanced` | run `valid` | k = 1: "The once-a-turn forces cancel, and so do their couples: the primary is fully balanced." k = 2: "The twice-a-turn forces cancel, and so do their couples: the secondary is fully balanced." |
| Force balanced, couple not | `force-balanced-only` | run `valid` | "The {once-a-turn | twice-a-turn} forces cancel, but they are at different places along the shaft, so they rock the engine end to end with a couple of {M} N·m." |
| Couple balanced, force not | `couple-balanced-only` | run `valid` | "The {once-a-turn | twice-a-turn} parts add to a force of {F} N, but they leave no couple about the middle of the engine." |
| **Primary and secondary both fully balanced** | `balanceState` `primary-and-secondary-balanced` | run `valid` | "The once-a-turn and twice-a-turn forces and couples all cancel. The exact force left is {F} N, from the much smaller higher parts." |
| One cylinder | N = 1 | run `valid`; couples 0 (the cylinder is the centre plane, d09:L184) | — |
| Short form poor | `shortFormLargestError` > 5 % of P (rod shorter than about 2.3 cranks: n < 2.272, d09x:L13) | run `valid`, diagnostic `d09.short-form-poor` `[New]` | More: "With a rod this short, the once-a-turn plus twice-a-turn form misses the true force by up to {e} % of P." |
| Harmonics not converged `[New]` | the doubling of 2.1 reaches 2¹⁷ points without agreeing (a rod longer than the crank by only a very small part; near n − 1 = 1 × 10⁻⁶ in the runtime model) | run `valid`, diagnostic `d09.harmonics-not-converged`; `exactHarmonics` and `exactOrderAmplitudes` omitted; the exact force at an angle is still given | More: "With a rod this close to the crank's length, the separate once-, twice- and four-times-a-turn parts cannot be worked out accurately." |
| Counterweight share ½ | c = 0.5 | run `valid` | "The once-a-turn shake is now {P/2} N in every direction: half of it has moved across the stroke." |
| Saved case for something else | a snapshot of another topic, model, version, schema or convention, or a solver configuration other than the one a run records (4.1), the empty record included | `unsupported`, `d09.unsupported-snapshot` | "This saved case was made for a model, version or setting that this page does not have." |
| Query outside the turn | θ < 0 or θ > 2π | query `unsupported`, `d09.crank-angle-out-of-range` | Not reachable by a learner: "The crank angle must be from 0° to 360°." |

There are **no events**, **no branches** and **no singular states**: with l > r the exact force is finite at every angle (D01 2.1 Status). No quantity without a value is shown as 0°: the angle of a balanced phasor is `underdetermined` (master U5, plan YM3). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). In the Experiment no free entry exists, so only the balance, motion and counterweight sentences occur there.

### 2.7 What D09 owns, consumes, and who may consume it (candidate, not frozen)

D09 owns exactly these equations (plan YE3, YE4; master P2):

1. The primary and secondary split of one cylinder's shaking force: the amplitudes P = m_R r ω² and S = P/n, the exact harmonic amplitudes H_k of D01's F_I, and the measure of how far the two-term form is from the exact force (YE3).
2. The counterweight residual of one cylinder along and across the stroke, its largest in any direction, and the statement that it leaves the secondary untouched (YE3).
3. The in-line engine force and couple of each order from the crank angles and cylinder planes (5), the zero rules of 2.3, the order and balance states, and the exact force and couple left over a turn (YE4).

D09 consumes, and does not re-derive (candidate edges, approval at the start of D09's cycle, master Q3):

| From | What D09 takes | Note |
|---|---|---|
| D01 (E2) | F_I = −m_R a at any crank angle, positive away from the shaft, at any speed including rest | Edge added by YD-2. From revision 0.3 D01 offers F_I alone as `d01InertiaForceAt` (candidate, not frozen), which needs no gas load or stroke direction (D01 2.7, 5.5-F28); D09 takes that (5.5-F14) |
| K06 | the exact acceleration (through D01) and the short-form acceleration −r ω² (cos θ + cos 2θ/n), which D09 multiplies by −m_R to form (1) | K06 refuses ω = 0; D09 inherits D01's handling at rest (D01 2.3, its WD-2) |
| M04 | the in-line pose and the frame (through D01 and K06) | — |
| D07 (YE1) | the arrow sum of directed quantities and its compensated component sums, used with unit arrows at α_i and 2α_i | D07 2.7 item 1: any number of arrows; D09 keeps its own convention (same counter-clockwise sense) and its zero rule, the factor 1 × 10⁻¹² relative to its own sum of weights, N |
| D08 (YE2), from revision 0.3 | the arm-weighted arrow sum Σ w (z − z_ref)(cos α, sin α) with its signed arms and the reference-plane rule, used with w = 1, z_ref = 0 and the arrows at α_i and 2α_i | D08 2.7 item 1, offered by D08 and taken here (5.5-F8). D09 takes the sum only, not D08's direction of the moment: D09's couples are about +y from forces along the stroke. Zero rule of 2.3, relative to Z |

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, thetaRad)`, and, from revision 0.6, `exactFormulaParts(n, thetaRad)`, the two parts A and B of F = P [cos θ + A/B] that a worked solution prints. Snapshot: topicId `D09`, modelId `d09-reciprocating-balance`, modelVersion `0.1.0`, schemaVersion 1, conventionId `D-xy-ccw-v1`, solverConfig: `method`, `zeroRule`, `harmonicPointsMin`, `harmonicPointsMax` and the versions `modelD01`, `modelK06`, `modelD07` and `modelD08` (revision 0.8).

Candidate consumers: none is proposed by the plan. D09 does **not** own: x, v, a or the short acceleration (M04, K02, K06); the inertia force, piston effort and crank torque (D01); the one-plane and two-plane balance of rotating masses and the arm-weighted couple sum (D07, D08); the torque of an engine and its smoothness (D02 to D05); vibration of the engine on its mounts (V part).

### 2.8 Sampling, cursor and query policy

Query coordinate θ in radians, 0 ≤ θ ≤ 2π inclusive; 2π returns exactly the values at 0 (seam: 0.0 N on the four-cylinder preset, d09:L662). Curves (YP4) and the export are sampled every 1° from 0° to 360° (361 rows, the ends identical) plus the cursor row, as D01 2.8. The exact harmonics use the 360 distinct samples (2.1 Method; grid convergence F20: 360, 720 and 4096 points agree with the series route to 4 × 10⁻¹⁶ of P, d09:L235 to L240). Run extremes: grid of 3600 then golden-section refinement. Playback one turn every 6 s at every speed (as D01) `[New]`, badge "Shown slowed: the real engine turns at {N} rev/min."; display angle from the clock, never accumulated per frame (master U4); hidden tab or section change pauses; reduced motion: no turning, the learner moves the cursor.

## 3. Teaching content and experiment design

Learner text (version D09-content-0.3): `draft/content.md`, blocks D09-intro, D09-FIG1 to D09-FIG6, D09-concepts (the words and symbols list at the top of Concepts), D09-C1 to D09-C7, D09-A001 to D09-A003, D09-solve, D09-P001 to D09-P008, D09-assessment, D09-P101 to D09-P106 and D09-summary. This section states the design; where the manuscript words a sentence of 3.1 to 3.8 differently, the manuscript is the wording for review.

### 3.1 Overview (route `intro`)

- **Application and question.** The test stand and the car engine (1.3); the driving question. Figure D09-FIG1 (original, procedural): the D01 rig in side view on a test stand with an arrow "shake along the cylinder", beside a row of four cylinders seen from above with their crank angles.
- **Prerequisite refresher.** Two sentences and links: "In Slider-crank forces and torque you found the piston's inertia force, −m a, largest at the outer end of the stroke. In Rotating mass balance you added m r as arrows and put back the opposite." A third sentence (revision 0.3) recalls D08: the arrows multiplied by their distance along the shaft.
- **Outcomes.** The three objectives of 1.2 in learner words. **Effort.** "About 45 minutes."
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Concepts open with a short list of the words and symbols used (θ, α, r, l, n, m, ω, a, P, S, c, z, couple, amplitude). Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. A prompt is shown at the start of its block, before the text that answers it (revision 0.4). Figures are stills of the Experiment or drawings in the same style (original, procedural).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| D09-C1 | The piston shakes the frame | "Every time the piston is speeded up or slowed down, the frame has to push it. The piston pushes back on the frame with its inertia force, the −m a you met in Slider-crank forces and torque: 411 N away from the shaft at the outer end, 229 N toward it at the inner end." | D09-FIG2: the rig with the force on the frame at the two stops (d09:L12, L13) | — | "Where in the turn is the shake on the frame largest?" |
| D09-C2 | Once a turn and twice a turn | "This force is very nearly the sum of two waves: a primary one that goes round once a turn, P = m r ω², and a secondary one that goes round twice a turn, S = P divided by the rod-to-crank ratio." | D09-FIG3: the preset's force curve with its primary (320 N) and secondary (91.4 N) on one fixed scale (d09:L10, L11, L35 to L48) | M-b | "Which part do you expect to be larger?" |
| D09-C3 | How good the short form is | "Primary plus secondary is a short form, not the exact force. On this engine it is at most 4 N out, 1.2 % of P, at a quarter turn. The shorter the rod, the worse it gets. The primary is exactly the once-a-turn part of the true force; the secondary is only close to the true twice-a-turn part." | D09-FIG3 detail at 90°: exact −95.4 N against −91.4 N (d09:L24) | M-c | — |
| D09-C4 | What a counterweight can do | "A counterweight opposite the crank pulls outward in every direction as it turns. Along the stroke it cancels part of the primary; across the stroke it adds a shake that was not there before. It cannot touch the secondary at all." | D09-FIG4: the force left along and across for shares 0, ½, ⅔ and 1 (d09:L51 to L58) | M-a | "Suppose a counterweight is big enough to cancel the whole once-a-turn force along the stroke. Is the shake gone?" |
| D09-C5 | Several cylinders | "In an engine, each crank is turned by its own angle. The primary forces add like arrows at the crank angles; the secondary forces add like arrows at twice the crank angles. Spread the cranks well and the arrows close." | D09-FIG5: the phasor diagrams of the three-cylinder engine at α and at 2α (d09:L144 to L148) | — | "Four cylinders at 0, 180, 180 and 0°: which arrows close?" |
| D09-C6 | Couples from the spacing | "The cylinders sit at different places along the shaft. Forces that cancel can still rock the engine end to end. Multiply each force by its distance from the middle of the engine and add those too." Comparing two crank arrangements (revision 0.4): four of the preset cylinders at 100 mm with cranks at 0, 180, 0, 180° leave a once-a-turn couple of 64 N·m, the same cranks at 0, 180, 180, 0° leave none, and the twice-a-turn force is 366 N in both (d09:L776 to L779). | D09-FIG6: the two-cylinder engine at 0 and 180°: the once-a-turn forces cancel, couple 32 N·m (d09:L89, L90) | M-d | "If the forces of an engine cancel, must its couples?" |
| D09-C7 | The gas force does not shake the frame | "The gas pushes the piston one way and the cylinder head the other with the same force, so it adds no shake along the stroke. It does twist the engine on its mounts, the torque reaction of Slider-crank forces and torque." | — | M-e | — |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (plan YN1, working decision YD-7). Controls: Play, Reset this, one activity action, More, Next (five at most). The stage shows the machine drawing and **one** figure that the activity sets (YN5 as amended, finding 5.5-F1): the force curve against crank angle (YP4) in A001 and A002, the phasor diagram in A003. No Plant visit (YN4, YD-6). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (D09-A001) | Two waves | "Run the engine and compare the force with its two parts." | Preset; Play; the crank-angle cursor (drag in 1° steps; keys 1°, Shift 10°) | "Once a turn plus twice a turn comes within 4 N of the true force, out of 411 N." (d09:L12, L17). At the cursor, sizes with directions in words (YC7): "At {θ}° the true force is {F} N {away from | toward} the shaft; the primary is {p} N {…} and the secondary {s} N {…}." (d09:L35 to L48) | The exact harmonics 320, 93.4, 2.0 and 0.05 N (d09:L14); P = 320 N, S = 91.4 N; the gap curve |
| 2 (D09-A002) | Add a counterweight | "Choose how much counterweight to add, and watch the shake." | Share buttons 0, ½, ⅔, 1 (one group); Play | c = 0: "The shake is all along the stroke, up to 411 N." c = ½: "The once-a-turn shake is now 160 N in every direction: half of it has moved across the stroke. The twice-a-turn part, 91 N, is untouched, so along the stroke the force still reaches 251 N." c = ⅔: "Once a turn: 107 N along the stroke and 213 N across it." c = 1: "No once-a-turn shake along the stroke, but 320 N across it. Along the stroke 95 N, mostly twice a turn, is left." (d09:L51 to L58) | The along and across curves on one scale; the exact parts left before and after (d09:L62 to L66); at ½ the primary left turns the opposite way at constant size (d09:L59, L60) |
| 3 (D09-A003) | More cylinders | "Choose an engine and see what is left." | Engine buttons 2, 3, 4, 6 cylinders (one group), pitch 100 mm, the preset cylinder; a toggle "Once a turn / Twice a turn" for the phasor diagram | Two (0, 180°): "The once-a-turn forces cancel but rock the engine with 32 N·m. Twice a turn, 183 N is left." Three (0, 120, 240°): "Both forces cancel. The couples do not: 55 N·m once a turn and 16 N·m twice a turn." Four (0, 180, 180, 0°): "The once-a-turn forces and couples cancel. 366 N twice a turn is left." Six (0, 240, 120, 120, 240, 0°): "The once-a-turn and twice-a-turn forces and couples all cancel. What is left, 0.29 N, comes from a small part that repeats six times a turn." (d09:L89 to L91, L105 to L107, L119 to L122, L134 to L140) | The phasor diagrams at α and 2α (d09:L144 to L148); the four amplitudes in a table; the exact force left (d09:L95, L110, L125, L140) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| D09-A001 | LO1 | Paused; preset at θ = 0; curve plot empty with fixed axes 0 to 360° and −450 to +450 N | Explored after one Play or after the cursor has visited both stops and 90° | The observation sentences with model values | P001, P005, P101, P102 |
| D09-A002 | LO2 | Paused; preset with c = 0; the curve plot shows "along the stroke" and "across the stroke" on the same fixed scale | Explored after three shares have been chosen | The observation sentences | P001, P002, P006, P103, P104 |
| D09-A003 | LO3 | Paused; the two-cylinder engine; phasor diagram at α, scale "10 units = 1 cylinder", closed marker below 0.05 units `[New]` | Explored after three engines have been chosen and the toggle used once | The observation sentences; closed markers | P003, P004, P007, P008, P105, P106 |

The guess, where offered, is a choice of three before the action, never marked (X5): A001 "the secondary is about the same as the primary / about a quarter of it / tiny"; A002 "a full counterweight removes the shake / moves it across / makes it worse"; A003 "four cylinders: nothing left / once-a-turn left / twice-a-turn left".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Primary and secondary amplitudes and values at a crank angle; short form against the exact force | P001 steps 1 to 3 | P005 |
| M2 Counterweight: its mass, the force left along and across, the largest left, the share that makes the largest smallest | P001 steps 4 to 6, P002 | P006 |
| M3 In-line engine: the table of α, 2α and z, the four amplitudes by phasor sums, and the balance states | P003, P004 | P007, P008 |

Mapping of the chapter plan's case names (finding 5.5-F2):

| Plan name (6.3) | This file | Role |
|---|---|---|
| D09-W1 | D09-P001 | worked, M1, M2 |
| — (new) | D09-P002 | worked, M2 |
| D09-W2 | D09-P003 | worked, M3 |
| — (new) | D09-P004 | worked, M3 (forces balanced, couples not) |
| D09-P1 | D09-P005 | practice, M1 |
| — (new) | D09-P006 | practice, M2 |
| D09-P2 | D09-P007 | practice, M3 |
| — (new) | D09-P008 | practice, M3 (secondary fully balanced, primary couple left) |
| heading 10 blueprint, LO1 to LO3 | D09-P101 to D09-P106 | assessment, two per objective |
| heading 7, activities 1 to 3 | D09-A001 to D09-A003 | Experiment |
| heading 5, preset and activity rows | fixtures D09-F1 to D09-F9 | — |
| starter section 5 | fixture D09-F0 | — |

All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P005, P007 introductory; the others intermediate. Each worked case shows given and unknown, the drawing, the principle, substitutions with units, the signed result and its meaning, revealed step by step; each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8). Answers are checked with the rule of 3.6. Every item says whether it wants the exact force or the short form. Working values are shown to four or five figures and carried in full, and the learner is told that a last figure may differ by one (revision 0.4; full values d09:L756 to L771; the 4 s.f. tables are at d09:L389 to L404 and L557 to L570). Each worked case with a diagram line has a text alternative for it. Practice problems have answer fields with their units and say what sign to give. P001 and P007 open their exact case in the Experiment view, on a printed fixed scale of its own chosen to hold that case (the −450 to +450 N scale of A001 and A002 does not hold P001's 711 N; revision 0.3); the others have no lab link. P007's link appears only after a correct answer or a reveal.

**D09-P001 (worked; M1, M2; plan W1).** One cylinder: crank 60 mm, rod 240 mm, reciprocating mass 2.4 kg, 600 rev/min. A counterweight at 80 mm carries 2/3 of m_R r. At a crank angle of 30°, find the primary, secondary and exact forces, the counterweight mass, and the once-a-turn force left along and across the stroke.
1. n = 240/60 = 4; ω = 600 × π/30 = 62.832 rad/s; P = 2.4 × 0.060 × 62.832² = 568.49 N; S = 568.49/4 = 142.12 N (d09:L249 to L252, L756; ch:L183, L184).
2. At 30°: primary 568.49 cos 30° = 492.33 N; secondary 142.122 cos 60° = 71.061 N; short form 563.39 N, away from the shaft (d09:L259; ch:L187 to L189).
3. The exact force (from D01's −m a) is 565.7 N: the short form is 0.40 % low here (d09:L259, L260). At the stops the exact force is +710.6 N and −426.4 N (d09:L253, L254).
4. Counterweight: m_c r_c = 2/3 × 2.4 kg × 60 mm = 96 kg·mm; at 80 mm, m_c = 1.20 kg (d09:L261, L262; ch:L190).
5. Left at 30°, once a turn: along (1 − 2/3) × 492.33 = 164.11 N; across −(2/3) × 568.49 × sin 30° = −189.50 N (toward −y); together 250.7 N (d09:L266; ch:L191, L192).
6. Over a turn the once-a-turn part left is at most 189.5 N along and 379.0 N across, so 379.0 N in any direction (d09:L263; ch:L193). With every part included the largest in any direction is 410.9 N, at 97.4° (d09:L264). The secondary, 142.1 N, is untouched (d09:L265).
Answers: primary 492 N, secondary 71.1 N, short form 563 N, exact 566 N; counterweight 1.20 kg; once-a-turn force left 164 N along and 189 N across (toward −y). Interpretation: two thirds of the counterweight moved most of the once-a-turn shake across the stroke.

**D09-P002 (worked, new; M2).** One cylinder: crank 50 mm, rod 200 mm, 1.6 kg, 1500 rev/min. A counterweight at 80 mm carries 60 % of m_R r. Find its mass, the once-a-turn force left at 45°, the largest once-a-turn force left over a turn, and compare with no counterweight and with half.
1. ω = 157.08 rad/s; P = 1.6 × 0.050 × 157.08² = 1973.9 N; S = 493.48 N (d09:L270 to L273, L757).
2. m_c r_c = 0.6 × 1.6 × 50 = 48 kg·mm; at 80 mm, 0.600 kg (d09:L282, L283).
3. At 45°: along 0.4 × 1973.9 × 0.70711 = 558.31 N; across −0.6 × 1973.9 × 0.70711 = −837.46 N; together 1006.5 N (d09:L287).
4. Largest once a turn: along 789.6 N, across 1184 N, any direction 1184 N = 0.6 P (d09:L284).
5. Before: 1974 N, all along the stroke (2467 N with the secondary, at the outer stop, d09:L290). With half: 987 N in every direction, the smallest largest any share can give (d09:L291).
6. The secondary, 493.5 N twice a turn, is the same in all three (d09:L286).
Answers: 0.600 kg; 558 N along and 837 N across (toward −y) at 45°; largest once-a-turn force left 1184 N; a share of ½ would give 987 N. Interpretation: with more than half the counterweight the once-a-turn shake across the stroke is the larger one; with every part included the shake along the stroke is still the larger, 1283 N against 1184 N (d09:L285).

**D09-P003 (worked; M3; plan W2).** Two cylinders with cranks at 0° and 90°, 120 mm apart; each 1.5 kg, crank 50 mm, rod 200 mm; 1200 rev/min. Find the primary and secondary forces and couples about the middle of the engine.
1. ω = 125.664 rad/s; P = 1.5 × 0.050 × 125.664² = 1184.4 N; S = 296.1 N (d09:L295, L758). z = −60 and +60 mm.
2. Once a turn (α = 0, 90°): cos 1, 0; sin 0, 1; sums (1, 1), size 1.4142 at 45°. z cos −60, 0; z sin 0, 60; sums (−60, 60) mm, size 84.853 mm at 135° (d09:L296, L389, L390, L770).
3. Primary force 1184.4 × 1.4142 = 1675 N; primary couple 1184.4 × 0.084853 = 100.50 N·m (d09:L298, L299; ch:L197).
4. Twice a turn (2α = 0, 180°): cos 1, −1, sum 0, so no secondary force. z cos −60, −60, sum −120 mm: secondary couple 296.1 × 0.120 = 35.53 N·m (d09:L297, L300, L301, L391, L392; ch:L198).
5. Neither order is fully balanced (d09:L306). The primary force is not zero, so the primary couple is the couple about the middle of the engine only.
Answers: primary force 1675 N, primary couple 100.5 N·m; secondary force 0, secondary couple 35.5 N·m. The exact force reaches 1685 N, the exact couple 118.8 N·m (d09:L304, L305).

**D09-P004 (worked, new; M3).** Three cylinders, cranks at 0, 120 and 240°, 150 mm apart; each 1.0 kg, crank 40 mm, rod 160 mm; 2000 rev/min. Which forces and couples cancel? Find those that do not.
1. ω = 209.44 rad/s; P = 1.0 × 0.040 × 209.44² = 1754.6 N; S = 438.65 N (d09:L310, L759). z = −150, 0, +150 mm.
2. Once a turn: cos 1, −0.5, −0.5; sin 0, 0.866, −0.866: both sums 0, so no primary force. z cos −150, 0, −75 (sum −225); z sin 0, 0, −129.9 (sum −129.9): 259.81 mm at 210°. Primary couple 1754.6 × 0.25981 = 455.9 N·m (d09:L311, L313, L314, L393, L394, L771).
3. Twice a turn (2α = 0, 240, 120°): sums 0, no secondary force. z cos −150, 0, −75; z sin 0, 0, 129.9: 259.81 mm at 150°. Secondary couple 438.65 × 0.25981 = 114.0 N·m (d09:L312, L315, L316, L395, L396).
4. Both forces balance, neither couple: neither order is fully balanced (d09:L321). Because both forces are zero, these couples are the same about every plane.
5. The exact force left is about 0.39 N, from the sixth-order part (d09:L317, L319).
Answers: primary and secondary forces 0; primary couple 456 N·m; secondary couple 114 N·m.

**D09-P005 (practice; M1; plan P1).** One cylinder: crank 50 mm, rod 225 mm, 1.8 kg, 900 rev/min. At 45°, find the primary, the secondary, their sum (short form) and the exact force; and the exact force at each stop. Each force with its sign.
Hints: (1) "n = l/r; P = m r ω² with ω in rad/s." (2) "cos 2 × 45° = cos 90° = 0."
Solution: n = 4.5; ω = 94.248 rad/s, P = 799.44 N, S = 177.65 N (d09:L324 to L327, L760); primary 565.29 N, secondary 0, short form 565.29 N, exact 567.6 N, 2.28 N more (d09:L334, L335, L773); stops +977.1 N and −621.8 N (d09:L328, L329; ch:L202 to L207). Answers: +565 N, 0, +565 N (short form), +568 N (exact); +977 N, −622 N. The short form and the exact force are marked with rtol 0.001 so that they are told apart (3.6).
Feedback: forces about 1000 times too big, r left in millimetres; about 91 times too big, rev/min used as rad/s (d09:L774); the same value for short and exact; inner-end force given as positive.

**D09-P006 (practice, new; M2).** One cylinder: crank 45 mm, rod 180 mm, 2.0 kg, 1200 rev/min, with a counterweight at 60 mm carrying half of m_R r. Find the counterweight mass, the once-a-turn force left along and across at 120°, with their signs, and the largest once-a-turn force left in any direction.
Hints: (1) "m_c r_c = c m_R r; then divide by 60 mm." (2) "Along: (1 − c) P cos θ. Across: −c P sin θ."
Solution: ω = 125.66 rad/s, P = 1421.2 N, S = 355.3 N (d09:L340, L341, L761); m_c = 0.5 × 2.0 × 45/60 = 0.750 kg (d09:L351); at 120°: along −355.3 N (toward the shaft), across −615.4 N, together 710.6 N (d09:L355); largest once a turn 710.6 N = P/2 at every angle (d09:L352). With the secondary (−177.7 N at 120°) the short form left along is −533.0 N (d09:L775); with every part it is −532.8 N, and the largest force left in any direction over a turn is 1065.9 N (d09:L353, L356). Answers: 0.750 kg; −355 N and −615 N; 711 N.

**D09-P007 (practice; M3; plan P2).** Four cylinders, cranks at 0, 180, 180, 0°, 110 mm apart; each 1.2 kg, crank 45 mm, rod 160 mm; 3000 rev/min. (a) Find the four amplitudes. (b) Find them for cranks at 0, 180, 0, 180° instead, and say which one the arrangement of (a) removes (revision 0.4).
Hints: (1) "z = −165, −55, 55, 165 mm." (2) "Twice the crank angles are all 0° or 360°."
Solution: ω = 314.16 rad/s, P = 5329.6 N, S = 1498.9 N (d09:L360, L762). (a) Primary force and couple 0 (d09:L363, L364); secondary force 4 S = 5995.8 N; secondary couple 0 because Σz = 0 (d09:L365, L366, L397 to L400; ch:L212). Exact largest 6248 N (d09:L369). (b) Primary force 0; z cos −165, 55, 55, −165 (sum −220 mm), primary couple 5329.6 × 0.220 = 1172.5 N·m; secondary force 5995.8 N, couple 0 (d09:L780, L781). Answers: (a) 0, 0, 5996 N, 0; (b) 0, 1173 N·m, 5996 N, 0; (a) removes the primary couple.

**D09-P008 (practice, new; M3).** Four cylinders, cranks at 0, 90, 270, 180°, 100 mm apart; each 1.0 kg, crank 40 mm, rod 150 mm; 1800 rev/min. For each of the four amplitudes say whether it is zero (a choice "zero / not zero"), and give the value of each that is not.
Hints: (1) "z = −150, −50, 50, 150 mm." (2) "Twice the angles: 0, 180, 540 = 180, 360 = 0°."
Solution: ω = 188.50 rad/s, P = 1421.2 N, S = 378.99 N (d09:L375, L763); primary force 0; z cos −150, 0, 0, −150 (sum −300 mm); z sin 0, −50, −50, 0 (sum −100 mm): 316.23 mm at 198.4°, primary couple 1421.2 × 0.31623 = 449.4 N·m (d09:L376, L379, L401, L402, L771); secondary force 0 and couple 0 (d09:L377, L380, L381, L403, L404). Secondary fully balanced only (d09:L386); exact force left 28.5 N, from the fourth-order part (d09:L382, L384). Answers: primary force, secondary force and secondary couple zero; primary couple 449 N·m.

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision). No item depends on the current Experiment case. Answers are computed by `reference/d09_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| D09-P101 | LO1 | "One cylinder: crank 55 mm, rod 220 mm, reciprocating mass 1.5 kg, 1000 rev/min. Find the primary and secondary amplitudes, and the primary, the secondary and their sum (short form) at a crank angle of 60°." | P 904.7 N; S 226.2 N; primary 452.4 N; secondary −113.1 N; sum 339.3 N (d09:L412, L413, L420) | (1) "ω = 104.7 rad/s; n = 4." (2) "The secondary uses cos 120°." | S about 3620 N: "Divide P by n, do not multiply." (d09:L533) Secondary +113.1 N: "Twice 60° is 120°, and cos 120° is negative." |
| D09-P102 | LO1 | "One cylinder: crank 40 mm, rod 120 mm, 1.0 kg, 1500 rev/min. At a quarter turn (90°), find the exact force on the frame and the short-form force, and say how far apart they are as a share of P, as a positive number." | exact −348.9 N; short form −329.0 N; apart 2.02 % of P (d09:L426, L427, L433 to L435) | (1) "At 90° the primary is zero; the short form is −S." (2) "The exact force is F = P [cos θ + (n² cos 2θ + sin⁴θ) ÷ (n² − sin²θ)^1.5]." | Short form given for the exact: "That is the short form. With a rod this short the exact force is not the same." (revision 0.7; d09:L535) About −2961 N: "S is P divided by n = 3." (d09:L437) |
| D09-P103 | LO2 | "One cylinder: crank 60 mm, rod 300 mm, 3.0 kg, 600 rev/min, with a counterweight carrying 75 % of m_R r. At 60°, find the once-a-turn force left along the stroke and across it. What is the largest once-a-turn force left in any direction over a turn?" | along 88.83 N; across −461.6 N (toward −y); largest 533.0 N (d09:L451, L452, L455) | (1) "P = 710.6 N." (2) "Across: −c P sin θ. Largest: the larger of (1 − c) P and c P." | Across 153.9 N: "Across the stroke it is the counterweight's share c, not 1 − c." (d09:L458) Across +461.6 N: "The counterweight is opposite the crank, so across it pulls toward −y here." |
| D09-P104 | LO2 | "One cylinder: crank 50 mm, rod 200 mm, 2.0 kg, 1200 rev/min. (a) Which counterweight share makes the largest once-a-turn force left, in any direction, as small as possible, and what is it? (b) What counterweight mass at 75 mm gives that share?" (The share is typed as a decimal between 0 and 1.) | (a) 0.5; 789.6 N; (b) 0.667 kg (d09:L470 to L473) | (1) "The largest left is the larger of (1 − c) P and c P." (2) "m_c r_c = c m_R r." | Share 1: "A full counterweight leaves 1579 N across the stroke." (d09:L476) |
| D09-P105 | LO3 | "Four cylinders, each 1.0 kg, crank 45 mm, rod 150 mm, 90 mm apart, run at 2400 rev/min. The cranks are at 0, 180, 0, 180°. They are rearranged to 0, 180, 180, 0°. For both, give the primary force, primary couple, secondary force and secondary couple, and say which one the change removes." | before: 0; 511.6 N·m; 3411 N; 0. After: 0; 0; 3411 N; 0. The change removes the primary couple (d09:L482 to L485, L497 to L505) | (1) "z = −135, −45, 45, 135 mm." (2) "Twice every crank angle is 0° or 360°." | Secondary force 0: "Twice 180° is 360°: all four secondary arrows point the same way." Primary couple after not zero: "With 0, 180, 180, 0° the z cos α values are −135, 45, −45, 135 mm: add them again, each with its sign." (revision 0.7) |
| D09-P106 | LO3 | "Two cylinders 100 mm apart, cranks at 0° and 120°; each 1.2 kg, crank 40 mm, rod 140 mm; 3000 rev/min. Find the primary force and the primary couple about the middle of the engine." | primary force 4737 N; primary couple 410.3 N·m (d09:L512, L513) | (1) "The two unit arrows add to one arrow of length 1, at 60°." (2) "z = −50 and +50 mm." | 9475 N: "The arrows are 120° apart, so their lengths do not simply add. Add them head to tail." (revision 0.7; d09:L523) 820.5 N·m: "Each cylinder is 50 mm from the middle, not 100 mm." (d09:L522) 473.7 N·m (revision 0.4): "The two arm arrows point different ways, so their lengths do not add to 100 mm. Add them head to tail: 86.6 mm." (d09:L782) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment, calculated answers)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), in the unit printed beside the field. Proposed `[New]`, pending FY-5 and CY-14: rtol = 0.005 for every magnitude (CY-14; as D01 3.6, D07 3.6 and D08 3.6), and atol 0.05 N for forces, 0.05 N·m for couples, 0.0005 kg for masses, 0.005 for a share, 0.05 percentage points for a percentage, 0.5° for an angle (difference modulo 360°; no item of this revision asks for an angle). One exception (revision 0.4): in P005 the short form and the exact force at 45° differ by 2.28 N (0.40 %), which rtol 0.005 cannot see, so those two fields have rtol 0.001. A sign or a direction word is required where the item asks for it. Each item states whether it wants the exact force or the short form; where the two differ by less than 0.5 % in an item that asks for only one of them (P001 at 30°: 0.40 %; P101 at 60°: 0.03 %, d09:L548 to L551) the item does not ask the learner to tell them apart, and either is accepted (finding 5.5-F9). The printed answer is always accepted. Marking check: in the first set, 13 answers are accepted and 7 slips rejected, 20 of 20 as intended (d09:L528 to L552); the practice problems and the remaining slips of 3.4 and 3.5 are a further 30 checks, 30 of 30 as intended (d09:L788 to L818). These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Diagrams: drawn by the model, not built by the learner (master L3)

The phasor diagrams (A003, P003, P004) and the curves (A001, A002) are drawn by the model from the case. No graphical method is taught as a marked construction in this revision: the engine sums are taught by the table of cosines and sines (M3), which is also the accessible form of the diagram. Whether learners should build the primary and secondary polygons by hand, as in D08 3.7, is open (FY-4; working proposal in section 7).

### 3.8 Recap (route `summary`)

- **Take-away** (draft, plan 6.3 heading 11): "A piston shakes along one line, once a turn and, a little, twice a turn. A rotating counterweight can only move part of that shake to the side. Several cylinders, with their cranks spread out, can cancel it."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Shaking force of one cylinder | F = −m_R a (D01), along the stroke | exact |
| Primary, once a turn | P cos θ, P = m_R r ω² | equal to the exact once-a-turn part |
| Secondary, twice a turn | S cos 2θ, S = P/n, n = l/r | short form, approximate |
| Counterweight share c | left (1 − c) P cos θ along, −c P sin θ across; largest max(1 − c, c) P, least at c = ½ | once-a-turn part; the secondary is untouched |
| Engine, primary | force P \|Σ e^{iα}\|, couple P \|Σ z e^{iα}\| | z from the middle of the engine |
| Engine, secondary | force S \|Σ e^{2iα}\|, couple S \|Σ z e^{2iα}\| | as above |

- **Limitations** (YX1): identical cylinders; massless rod; the gas force left out on purpose (C7); in-line engines only; the short form gets poor for short rods.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Free undamped vibration (V01, next after D09 in the master Q3 queue), linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, simulation-first pattern (U2): stage = the machine drawing with the activity's figure beside it (desktop) or below it (mobile); instruction above, observation below in a fixed place; controls under the stage. Mobile order: drawing, figure, instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's button group, More, Next. Advanced (More): the harmonics table, the residual table, the amplitudes table, cursor step buttons and exact entry |
| Parameter schema | No numeric input in the Experiment. A001: cursor only; A002: share buttons 0, ½, ⅔, 1; A003: engine buttons 2, 3, 4, 6 and the order toggle. Every choice is a committed case; hidden effective values (r, l, m_R, ω, the α_i and z_i, c) are listed in More and exported |
| Machine drawing | A001, A002: the D01 rig in side view (the shaft, crank, rod, piston and cylinder, drawn from D01's pose at the cursor through the owner's query; the renderer computes nothing, master U7), the counterweight opposite the crank in A002, and an arrow on the frame for the force along the stroke (and across, in A002), labelled "{F} N", at "10 units = 50 N". A003: the engine seen from above as a row of cylinders with each crank drawn at its angle at the cursor, cylinder numbers and z. Text alternative: "Crank at 90°. The engine is pushed 95 N toward the shaft." (values from the query) |
| Curve plot (YP4) | Force against crank angle, 0 to 360° on a fixed horizontal axis, a fixed vertical scale per activity (A001 −450 to +450 N; A002 the same, along and across; a case opened from a solved problem prints its own fixed scale); the exact force solid, the primary and the secondary dashed in two styles, their sum dotted, each labelled ("exact", "once a turn", "twice a turn, approximate", "sum, approximate"); the cursor line. Accessible alternative: the 30° table in More (d09:L35 to L48) |
| Phasor diagram (A003) | Unit arrows at α_i (once a turn) or 2α_i (twice a turn) head to tail in the order of the cylinders (YP2), with their sum dashed; fixed scale "10 units = 1 cylinder" (YP1); closed marker below 0.05 units; a second panel in More for the z-weighted arrows (the couple). Accessible alternative: the cosine and sine table |
| Visualization policy (U7) | `2d-only` (plan 6.3 heading 8): every quantity is a force along one line, a phasor in the plane of rotation, or a position along the shaft, which the side view, the top view, the curve and a flat phasor diagram show fully. A 3D view of the engine would add nothing the objectives need and would hide the curve scale. No 3D dependency or asset |
| Playback | One turn every 6 s, the badge, Play and pause, the cursor, reduced motion (2.8) |
| Compare, feedback, saved observation | A002 keeps the c = 0 curve faint behind the current one, with the change named (U5); A003 keeps the previous engine's four amplitudes beside the current ones. Saved observation to the notebook as D07 4 |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; invalid input cannot occur in the Experiment; an imported file with one is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup:** `topicId` "D09"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "D-xy-ccw-v1"; `parametersSI` (every key of 2.2 used by the run, including hidden effective values); `solverConfig` (the method, the zero rule, the fewest and most harmonic points, and the versions of D01, K06, D07 and D08); `assumptions` (the list of 2.1 row Assumptions); `consumed` (the owner model ids and versions of D01, K06, M04, D07, D08 used); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.5 as a Numeric with its status, its label `exact` or `approximate`, and for `underdetermined` its reason; outputs that do not apply omitted); `sampling` (coordinate "theta", unit "rad", start 0, end 2π, intervals 360, endpoints included, seam rule); `cursor` (θ and the query outputs at it); `observation` (learner text, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV** (three tables, each with the JSON record as metadata companion). Cylinder table: `cylinder,crank_angle_rad,axial_m,mass_kg,crank_m,rod_m`. Order table, one row per order 1, 2, 4, 6, 8: `order,short_form_force_N,short_form_couple_N_m,exact_force_N,exact_couple_N_m,force_phasor_size,force_phasor_angle_rad,couple_phasor_size_m,couple_phasor_angle_rad,status,reason` (short-form cells blank for orders 4 to 8; angles blank with status `underdetermined` when balanced). Crank-angle table, 361 grid rows plus the cursor row: `row,theta_rad,exact_force_N,primary_N,secondary_N,short_sum_N,exact_couple_N_m,along_left_N,across_left_N,status,reason` (the last two blank without a counterweight). Full precision (shortest round-trip form); UTF-8; RFC 4180; text cells beginning with =, +, − or @ prefixed with an apostrophe; numeric cells never prefixed. Values come from the model, never from the page.

**Print record:** objective, inputs, the drawing and the figure at the cursor, the learner's observation, results (P, S, the harmonics, the four amplitudes, the states, the counterweight residuals), assumptions, conclusion.

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts, never from the application (master S4). Full-precision values are in the d09 output; the chapter output prints six significant figures and is cited where it holds the number. **Model tolerance** (master S4 form, as D01 and D08): |actual − expected| ≤ atol + rtol·|expected|, rtol = 1 × 10⁻⁹, atol = 1 × 10⁻⁹ × the natural scale: N P for forces and harmonics, Z P for couples, N for phasor sums of order k, Z for z-weighted sums; 1 × 10⁻⁹ rad for the angles of phasor sums (when defined); 1 × 10⁻⁶ rad for the angle at which a largest value over a turn is reached (the smallest such angle, 2.5; a golden-section search on a flat top places the angle only to about 10⁻⁸ rad, so the 10⁻⁹ rad of revision 0.2 could not be met); 1 × 10⁻⁹ of P for the largest-over-a-turn values (refined extremes, 2.1). Booleans and statuses exact. **Angles are compared modulo 2π**: the difference actual − expected is first brought into (−π, π], so a result of 2π − ε matches 0 (revision 0.4). All inputs SI; θ and α are in degrees for reading only. `draft/fixtures.json` gives the unit of every expected key (`expectedUnits`); every expected number is printed in full on a cited line (section 12 of the d09 output where the older lines round it). The data are `draft/fixtures.json` (revision 0.4), generated by `reference/make_fixtures.py` from `reference/d09_reference.py`; each entry carries the output lines its numbers were found on (F22 to F26 are rule cases).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| D09-F0 | Starter: m_R 2, r 0.05, l 0.20, ω 10 | P = 10.0 N; S = 2.5 N (the **short form**, which is what the starter states); exact second harmonic H_2 = 2.5402504230697525 N, 1.61 % above S, recorded beside it; stops 12.5 and −7.5 N | ch:L476, L477; d09:L157 to L177 | Starter check kept: executed 22 December 2026, correct for the short form (plan HY-01) |
| D09-F1 | Preset: m_R 0.8, r 0.040, l 0.140, ω 100, one cylinder | n 3.5; P 320.0; S 91.42857142857142; stops 411.4285714285714 and −228.57142857142864; H 320, 93.36945274371813, −1.98737, 0.0475903, −0.00112556; odd harmonics below 3e−14; largest short-form gap 3.977 N at 90° (1.24281 % of P) | ch:L151 to L159; d09:L7 to L17; in full d09:L668 to L670 | Ordinary nominal case |
| D09-F2 | Preset, θ = 0, 30, 60, 90, 120, 150, 180, 270° | exact 411.4285714285714, 324.75952641916456, 114.35709879031018, −95.405567039991, −205.64290120968985, −229.49673200287626, −228.57142857142864, −95.40556703999107 N; primary and secondary as listed | d09:L18 to L48; in full d09:L671 to L676 | Activity A001 cursor values |
| D09-F3 | Preset with c = 0, 0.5, 2/3, 1 | primary left largest along / across / any: 320/0/320, 160/160/160, 106.667/213.333/213.333, 0/320/320; exact left: 411.429/0/411.429, 251.429/160/251.429, 198.095/213.333/236.525, 95.4056/320/333.919 | ch:L161 to L165; d09:L50 to L58; in full d09:L680, L682 to L684, L686 | Activity A002 |
| D09-F4 | Preset with c as F3 | residual harmonics: 1st along (1 − c) P, 1st across c P; 2nd 93.3695, 4th 1.98737, 6th 0.0475903 N unchanged | d09:L62 to L66; in full d09:L687, L689 | Counterweight leaves the secondary untouched |
| D09-F5 | Preset cylinder: one cylinder; two at 0, 180° and z ±0.05 | one: P, S, couples 0, `neither-balanced`; two: primary force 0, couple 32.0 N·m; secondary force 182.85714285714286, couple 0; exact largest force 190.811 N | ch:L168 to L170; d09:L69 to L97; in full d09:L691 to L692, L694 | Activity A003 |
| D09-F6 | Three at 0, 120, 240°, z −0.1, 0, 0.1 | forces 0; primary couple 55.425625842204084; secondary couple 15.83589309777259; exact force 0.142773 N (6th order); `neither-balanced` | ch:L171 to L173; d09:L99 to L112; in full d09:L696 | Activity A003 |
| D09-F7 | Four at 0, 180, 180, 0°, z −0.15 … 0.15 | primary force and couple 0; secondary force 365.7142857142857; couple 0; exact largest 381.622 N at 90°; `primary-balanced-only` | ch:L174 to L176; d09:L114 to L127; in full d09:L698 | Activity A003 |
| D09-F8 | Six at 0, 240, 120, 120, 240, 0°, z −0.25 … 0.25 | all four amplitudes 0; `primary-and-secondary-balanced`; exact 6th-order force 0.285542 N; exact largest 0.285545 N | ch:L177 to L179; d09:L129 to L142; in full d09:L700 | Balanced orders; exact force left |
| D09-F9 | Preset at 200 rad/s; preset with m_R 1.6 | P 1280, S 365.714, F(0) 1645.71 (ratio 4); F(0) 822.857 (ratio 2) | d09:L150 to L152; in full d09:L701 to L702 | Property: ω² and m_R scaling |
| D09-F10 | Preset with m_R = 0 | every force 0; `no-reciprocating-mass` | d09:L182 | **Zero reciprocating mass** |
| D09-F11 | Preset with ω = 0 | every force 0; `at-rest` | d09:L183 | At rest |
| D09-F12 | One cylinder | couples 0 | d09:L184 | Single cylinder |
| D09-F13 | Four-cylinder preset with every α + 37° | amplitudes unchanged (0.0) | d09:L185 | Property: phase shift |
| D09-F14 | Three-cylinder preset in reverse order | amplitudes unchanged (0.0) | d09:L186 | Property: order reversal (plan heading 12) |
| D09-F15 | Preset cylinder, cranks 0, 90°, z about 0, −0.06 and +0.06 references; four-cylinder preset about a plane 0.3 m away | primary couple 27.1529, 38.4, 38.4 N·m; four cylinders 0.0 | d09:L187 to L190; in full d09:L705 | Couple depends on the plane only when the force of that order is not zero |
| D09-F16 | Preset with c = 0.5 | size of the primary left 160 N at every angle; it turns the other way | d09:L59, L60, L191; in full d09:L709 | Property |
| D09-F17 | m_R 0.8, r 0.120, l 0.150 (n 1.25), ω 100 | H_2 952.4402294822064 against S 768; largest short-form gap 512 N at 90° (53.3 % of P); diagnostic `d09.short-form-poor` | d09:L192 to L204; in full d09:L711 | Short rod, lower domain |
| D09-F18 | m_R 50, r 0.120, l 0.300, ω 1000 | P 6.0e6; S 2.4e6; F(0) 8.4e6 N; gap 3.64358 % of P | d09:L206 to L216; in full d09:L712 | Upper domain |
| D09-F19 | Eight at 0, 180, 90, 270, 270, 90, 180, 0°, pitch 0.1 | all four amplitudes 0; exact 4th-order force 15.899 N; largest 15.908 N | d09:L220 to L233; in full d09:L713 to L715 | Most cylinders; exact force left |
| D09-F20 | Preset and F17: trapezoid on 360, 720, 4096 points | harmonics agree with the series route to ≤ 4.0e−16 of P | d09:L235 to L240; in full d09:L716 to L717 | Grid convergence of the model's method |
| D09-F21 | Preset with rods 0.100, 0.140, 0.200 | short-form gap 3.64358, 1.24281, 0.412415 % of P, at 90° | d09:L241 to L243; in full d09:L718 to L720 | Short form against n (as K06's table) |
| D09-F22 | Preset with l = r and l < r | `invalid-input`, `d09.rod-not-longer-than-crank` | by rule (2.6) | Cross-field |
| D09-F23 | Preset with r 0.0199, 0.1201; l 0.3001; m_R −0.1, 50.1; ω −1, 1000.1 | `d09.out-of-range`; `d09.speed-negative` for ω = −1 | by rule | Domains |
| D09-F24 | Preset with c −0.1, 1.1; c 0.5 on the two-cylinder engine; r_c 0 | `d09.out-of-range`; `d09.counterweight-one-cylinder-only`; `d09.out-of-range` | by rule | Counterweight |
| D09-F25 | 0 cylinders; 9 cylinders; α = 2π; z = 3.001; z not increasing | `d09.cylinder-count`; `d09.out-of-range`; `d09.cylinder-order` | by rule | Engine input |
| D09-F26 | m_R NaN; extra key `gasLoad`; query θ −0.01 and 2π + 0.01 | `d09.not-valid`; query `unsupported`, `d09.crank-angle-out-of-range` | by rule (master S2) | Non-finite, unknown key, query domain |
| D09-F27 | P001: 2.4, 0.060, 0.240, 600 rev/min, c 2/3, r_c 0.08, θ 30° | P 568.4892135027469; S 142.12230337568673; exact at 30° 565.6543166842972; short 563.387; m_c 1.2; left 164.109 along, −189.496 across; largest primary 378.993; exact any 410.897 at 97.35° | ch:L181 to L193; d09:L248 to L267; in full d09:L722 to L724 | Worked case |
| D09-F28 | P002: 1.6, 0.050, 0.200, 1500 rev/min, c 0.6, r_c 0.08, θ 45° | P 1973.9208802178723; m_c 0.6; left 558.309, −837.464; largest 1184.35; c = 0.5: 986.96 | d09:L269 to L291; in full d09:L726 to L727 | Worked case |
| D09-F29 | P003: 1.5, 0.050, 0.200, 1200 rev/min, α 0, 90°, z ±0.06 | primary force 1674.9274079133313; primary couple 100.49564447479986; secondary force 0; secondary couple 35.530575843921696 | ch:L195 to L198; d09:L293 to L306 | Worked case |
| D09-F30 | P004: 1.0, 0.040, 0.160, 2000 rev/min, α 0, 120, 240°, z −0.15, 0, 0.15 | forces 0; primary couple 455.8575006211245; secondary couple 113.96437515528106; exact force 0.391518 N, first reached at 30° (π/6) | d09:L308 to L321; in full d09:L730 | Worked case |
| D09-F31 | P005: 1.8, 0.050, 0.225, 900 rev/min, θ 45° | P 799.4379564882379; S 177.65287921960842; exact 567.5650583286882; stops 977.0908357078463, −621.7850772686295 | ch:L200 to L207; d09:L323 to L335; in full d09:L731 | Practice case |
| D09-F32 | P006: 2.0, 0.045, 0.180, 1200 rev/min, c 0.5, r_c 0.06, θ 120° | m_c 0.75; left −355.306, −615.408; largest 710.612; exact left along −532.8 | d09:L337 to L356; in full d09:L734 to L735 | Practice case |
| D09-F33 | P007: 1.2, 0.045, 0.160, 3000 rev/min, α 0, 180, 180, 0°, pitch 0.11 | secondary force 5995.784673661785; other three 0; with cranks 0, 180, 0, 180°: primary couple 1172.5090028494158, secondary force the same, other two 0 | ch:L209 to L212; d09:L358 to L371; in full d09:L737 | Practice case |
| D09-F34 | P008: 1.0, 0.040, 0.150, 1800 rev/min, α 0, 90, 270, 180°, pitch 0.1 | primary couple 449.4301849766072; other three 0; `secondary-balanced-only`; exact force 28.4788 | d09:L373 to L386; in full d09:L738 to L739 | Practice case |
| D09-F35 | P101: 1.5, 0.055, 0.220, 1000 rev/min, θ 60° | P 904.7137367665246; S 226.17843419163114; primary 452.357; secondary −113.089; sum 339.268 | d09:L409 to L421; in full d09:L741 | Assessment answer |
| D09-F36 | P102: 1.0, 0.040, 0.120, 1500 rev/min, θ 90° | exact −348.9432099819439; short −328.987; apart 2.02201 % of P | d09:L423 to L435; in full d09:L742 | Assessment answer |
| D09-F37 | P103: 3.0, 0.060, 0.300, 600 rev/min, c 0.75, θ 60° | left 88.8264 along, −461.556 across; largest primary 532.959 | d09:L438 to L456; in full d09:L743 | Assessment answer |
| D09-F38 | P104: 2.0, 0.050, 0.200, 1200 rev/min, c 0.5, r_c 0.075 | largest primary 789.568; m_c 0.6666666666666667 | d09:L459 to L474; in full d09:L744 | Assessment answer |
| D09-F39 | P105: 1.0, 0.045, 0.150, 2400 rev/min, pitch 0.09; α 0, 180, 0, 180° then 0, 180, 180, 0° | before: primary couple 511.6402921524724, secondary force 3410.9352810164823; after: secondary force 3410.9352810164823, others 0 | d09:L477 to L505 | Assessment answer |
| D09-F40 | P106: 1.2, 0.040, 0.140, 3000 rev/min, α 0, 120°, z ±0.05 | primary force 4737.4101125228935; primary couple 410.2717505590121; secondary 1353.55 N, 117.221 N·m | d09:L507 to L523 | Assessment answer |
| D09-F41 | The answer rule of 3.6 against the printed answers and the slips | 20 of 20 and 30 of 30 as intended | d09:L526 to L552, L788 to L818 | Marking check |
| D09-F42 | Four-cylinder preset, queries θ = 0, 45°, 90°, 2π | exact force 365.7142857142855, 7.9449867709491855, −381.62226815996416 N; couple 0; primary 0 to rounding; θ = 2π returns the θ = 0 values (seam 0.0) | d09:L656 to L662; in full d09:L748, L750 | Query and seam |

Coverage of the template's categories: ordinary source-style cases F27 to F40 (new numbers, no source); independently derived nominal F0, F1; limit and zero F10 to F12, F17, F18; invalid cross-field F22, F24, F25; invalid single-field F23, F26; singular: none in the domain (2.6); branch and event: none; symmetry and property F9, F13 to F16, F42 (seam); exact against approximate F0 to F2, F17, F21, F36; grid convergence F20.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): `reference/d09_reference.py`, exit 0, about 13 seconds, output byte-identical on a second run, line-feed endings; the chapter output as committed by the plan (not re-run here). Largest disagreement between routes, per quantity (d09:L581 to L596): exact harmonics, binomial series of the position against the trapezoid rule on the closed-form force, 2.4 × 10⁻¹⁶ of P over 95 comparisons; exact force at the stops against P (1 ± 1/n), 2.5 × 10⁻¹⁶; engine phasor sums, complex against compensated components, 3.0 × 10⁻¹⁶; engine amplitudes, phasors against the largest of 3600 samples refined, 8.4 × 10⁻¹⁶ to 1.8 × 10⁻¹⁵; counterweight residuals, closed against samples, 2.3 × 10⁻¹⁶, and components against a phasor sum, 3.0 × 10⁻¹⁶; the engine's exact largest force against the harmonic sum to the 40th order, 2.8 × 10⁻¹⁶. 4705 comparisons in 12 quantities; largest among exact routes 1.8 × 10⁻¹⁵. Two further routes are approximations and are reported apart: the closed-form force against a five-point second difference of the position (2.1 × 10⁻⁹ of P, the step's own error; plan: 3.3 × 10⁻¹⁰), and against the harmonic sum to the 40th order (3.1 × 10⁻¹² at n = 1.25, where the series converges slowest). A seeded sweep of 100 random engines (d09:L573 to L578) found shifts of every crank angle and reversal of the engine change no amplitude beyond 5.9 × 10⁻¹⁶ of N P, and H_1 = m_R r ω² to 3.7 × 10⁻¹⁶. The chapter script found the same quantities agreeing to 2 × 10⁻¹⁵ (ch:L496 to L504). Section 10 of the d09 output confirms that all 52 cited chapter values print the same digits (d09:L599 to L653).

**Executed for revision 0.3** (24 December 2026, `py -3.11 -B`): `d09_reference.py` run with the tie rule of 2.5 applied to every angle it prints for a largest value (four printed angles moved to the smallest one, d09:L110, L140, L167, L319; no value moved and no line number changed), output byte-identical on a second run; `d09_extra.py` run (grid doubling near n = 1, the 5 % ratio, a few numbers for the manuscript); `make_fixtures.py` wrote 43 fixtures (D09-F0 to D09-F42), byte-identical on a second run; `check_content.py` found 1135 of the 1136 numbers of `draft/content.md` in the two outputs, the 177 answer numbers among them; the one not found is 540, twice the given crank angle of 270° in the hint of P008. The check shows that a number is printed by a reference script, not that it stands in the right place; that was read by the author only.

**Executed for revision 0.4** (24 December 2026, `py -3.11 -B`): `d09_reference.py` with sections 12 to 14 appended (lines 1 to 662 unchanged but the label at line 533), output byte-identical on a second run, further marking checks 30 of 30; `d09_extra.py` output unchanged; `make_fixtures.py` wrote 43 fixtures, byte-identical on a second run; `check_content.py` found 1276 of the 1277 numbers of the manuscript, the 186 answer numbers among them; the one not found is again the 540 of the P008 hint. The same limit holds as for revision 0.3: a number found is printed by a script, not shown to stand in the right place.

**Executed for revision 0.6** (24 December 2026, `py -3.11 -B`): `d09_extra.py` with section 5 appended (no earlier line of its output changed); `make_fixtures.py` wrote the same 43 fixtures with only the revision field changed, and the new `written` block. `tests/content.test.ts` compares every number of the draft `content.ts` and `lesson.ts`, every marked answer and every slip value with that file, not with the model, and checks the printed arithmetic. This is a check of the draft by its author, not a review.

**Executed for revision 0.9** (30 December 2026, Windows 11): the unit tests of the topic (model, run, view, content and screen tests, the last in jsdom) with the shared check for internal IDs in learner text, 254 of 254 passed; lint of the topic folder and the type check of the repository in both catalogue modes, clean. On a temporary preview build that admits D09 and its unlisted prerequisites D01, D07 and D08 (restored afterwards): the two browser specs, 15 passed in each of Chromium, Firefox and WebKit (WebKit one test at a time), and the shared accessibility and internal-ID sweeps for D09 in Chromium, 7 passed. A first WebKit run had 14 passed and 1 failed: the spec forced a click that landed on the sticky section links; it now clicks without forcing. A probe of every section, activity and lab case found no label outside its drawing or on another, and no sideways scroll, in the three browsers at 320, 390 and 1366 px. This is a check of the draft by its author, not a review.

**Executed for revision 0.10** (30 December 2026, Windows 11): the topic's unit tests with the shared check for internal IDs, 256 of 256 passed; lint of the topic folder and the type check of the repository, clean. On a temporary preview build that admits D09 and its unlisted prerequisites D01, D07 and D08 (restored afterwards): the two browser specs, 15 passed in each of Chromium, Firefox and WebKit (WebKit one test at a time), and the two shared sweeps for D09 in Chromium, 7 passed. A check by the author, not a review.

**Property tests** (to be written in T2, not executed): F_I equals D01's E2 at every angle (consumption check); H_1 = P; no odd harmonic beyond the first; the largest primary left is max(1 − c, c) P (plan heading 12); the counterweight changes no harmonic above the first; the four amplitudes do not change when every α is shifted or the engine is reversed; the six-cylinder primary and secondary are zero (plan heading 12, short form) and its exact force keeps only the orders that are multiples of six: 6 H_6 cos 6θ and far smaller 12th and higher parts (largest 0.285545 N against 6 \|H_6\| = 0.285542 N); the forces scale with m_R and ω²; query at 2π equals query at 0; a couple of an order with zero force is the same about every plane.

**Sentence tests:** every number in an observation equals the model value formatted by YS5; every secondary value carries "twice a turn"; no sentence calls the short form "exact"; every "in every direction" sentence appears only for c = ½.

**Browser scenarios** (shared tests referenced, master Q1): entry state; A001 Play and cursor to 90°; A002 each share; A003 each engine and the order toggle; reduced motion; keyboard-only route; mobile at 320 and 390 px; save, reload and export reparse (JSON and the three CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3, C7 | A001 | P001 steps 1 to 3; P005 | P101, P102 | F0 to F2, F9 to F11, F17, F18, F20, F21, F27, F31, F35, F36 |
| LO2 | C4 | A002 | P001 steps 4 to 6, P002; P006 | P103, P104 | F3, F4, F16, F27, F28, F32, F37, F38 |
| LO3 | C5, C6 | A003 | P003, P004; P007, P008 | P105, P106 | F5 to F8, F12 to F15, F19, F29, F30, F33, F34, F39, F40, F42 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, draft 1.0). The plan is not edited.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | YN5 puts "one empty phasor diagram" on the stage for D07 to D09, but YP4 and D09's own activities 1 and 2 need a force curve, and only activity 3 needs a phasor diagram | YN5; YP4; 6.3 heading 7 | One figure set by the activity: the curve in A001 and A002, the phasor diagram in A003 (3.3, 4) |
| 5.5-F2 | The plan names cases W1, W2, P1, P2, which collide with master L4's `<topicId>-Pnnn` | 6.3 heading 9; master L4 | D09-P001 to P008 and P101 to P106 with the mapping of 3.4 (as D07 and D08) |
| 5.5-F3 | Activity 2's sentence for c = ½ ("The shake is 160 N whichever way you look") and for c = 1 ("No shake along the stroke") hold for the once-a-turn part only. With the secondary, the force along the stroke still reaches 251 N at c = ½ and 95 N at c = 1 | 6.3 heading 7, row 2; d09:L54, L58 | Observation sentences name the once-a-turn part and the twice-a-turn part left (3.3) |
| 5.5-F4 | W1's "largest residual over a turn 379.0 N" is the once-a-turn part; with every part the largest in any direction is 410.9 N, at 97.4° | 6.3 heading 9; d09:L263, L264 | Both given, labelled (P001 step 6) |
| 5.5-F5 | Activity 3's "Six: Everything cancels" and heading 12's property "six-cylinder all zero" hold for the short form only: the exact force keeps a sixth-order part of 0.286 N; the three-cylinder keeps 0.143 N and the eight-cylinder of F19 a fourth-order 15.9 N | 6.3 headings 7, 12; d09:L110, L138, L140, L229 | Sentence names what is left (3.3); the property is stated for the short form and the exact value is a separate fixture (F8, F19) |
| 5.5-F6 | YQ7 says the counterweight "adds c P sin θ across it (sign by YC3)"; under YC3 the sign is −c P sin θ, as the plan's own W1 output shows (−189.496 N) | YQ7; ch:L192 | Signed form (2.4 (3)) |
| 5.5-F7 | YC3 takes couples about the engine's centre plane, but the plan does not say that a couple of an order whose force is not zero depends on that choice (W2: primary force 1675 N, so its 100.5 N·m holds about the centre plane only) | YC3; 6.3 heading 9; d09:L187 to L189 | Stated in 2.4, 2.5 and on screen; F15 |
| 5.5-F8 | YE4's couple phasor Σ z e^{iα} is the same equation as D08's YE2 couple phasor with signed arm, but the plan gives D09 no D08 edge; master P2 asks for one owner | YM1, YM2 | Resolved in revision 0.3: D09 consumes D08's arm-weighted sum (D08 2.7 item 1, offered by D08) as a candidate edge; D09 still owns YE4, the engine force and couple of each order built on it. D08 is before D09 in the master queue, so the graph stays acyclic. For the edge review and YB-2 to confirm |
| 5.5-F9 | The 0.5 % tolerance (FD-5, CY-14) cannot tell the exact force from the short form at W1's 30° (0.40 %) or P1's 45° (0.40 %): an item that asks for "the exact force" at those angles accepts the short form | FY-5; d09:L548, L549 | An item that asks for only one of them does not rely on the difference; P102 asks at 90°, where they differ by 5.7 % (d09:L551). Revision 0.3 also said this of P005, which asks for both: from revision 0.4 its two fields have rtol 0.001 (3.6) |
| 5.5-F10 | The plan gives no domains, no rule for the cylinder order, no counterweight on an engine with more than one cylinder, no zero rules, and no states for zero reciprocating mass or rest | 6.3 headings 4, 12; YM3 | 2.2, 2.3, 2.6 |
| 5.5-F11 | YQ6 calls primary and secondary "the once-per-turn and twice-per-turn parts of the short form" without saying that the primary is exactly the first harmonic of the exact force while the secondary is not (H_2 93.37 N against S 91.43 N) | YQ6; d09:L14, L15, L577 | Labels of 2.4 and 2.5 |
| 5.5-F12 | YX1 quotes the short form's error for the D01 rig only (1.24 %). The domain allows any rod longer than the crank, where the error reaches 53 % at n = 1.25 | YX1; d09:L202 | Diagnostic `d09.short-form-poor` above 5 % `[New]` (2.6) |
| 5.5-F13 | The plan's property "reversing the order of cylinders leaves forces unchanged" holds for couples too (sizes), when z is mirrored with the order | 6.3 heading 12 | F14 covers both |

Findings about upstream topics (recorded here; those files are not edited on this branch):

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F14 | D01's run takes a gas load and a stroke direction and returns piston effort, rod force and torque; D09 needs F_I = −m_R a only, at 360 angles per run and at rest | D01 2.2, 2.7 (E2) | Settled: D01 revision 0.3 offers F_I alone as `d01InertiaForceAt` (D01 2.7, 5.5-F28; commit `36ac4c0`), candidate only; D09 takes that |
| 5.5-F15 | K06 refuses ω = 0, while D01 and D09 treat rest as valid | K06 2.2; D01 2.3 | D09 inherits D01's handling (query at 1 rad/s and scale) |
| 5.5-F16 | D01's own finding 5.5-F13 (no D01 edge to D09) is resolved here by adopting YD-2; D01's 2.7 lists D09 as a candidate consumer of E2, consistent with this file | D01 5.5-F13, 2.7 | Recorded for the edge review |
| 5.5-F17 | M04 (revision 0.3-authoring) is a preview-only draft with the frame-fixed chain built; the in-line pose D09 relies on (through D01 and K06) is its preview model, not an approved API | M04 2A, 6 | Recorded; no D09 action |

Topic-level findings:

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F18 | The 45-minute effort, the playback rate, the 1 to 8 cylinder bound, the 5 % short-form diagnostic and every `[New]` domain bound are unmeasured proposals | Kept as `[New]` |
| 5.5-F19 | Whether learners should build the engine phasor polygons by hand (as in D08 3.7) is not decided for D09 | Not built in this revision (3.7); FY-4 |
| 5.5-F20 | Revision 0.2 said the 360-point trapezoid rule is exact to rounding; it is not for a rod barely longer than the crank, which the domain allows (error 4.8 % of P at n = 1.0001, d09x:L9) | Corrected in 2.1: points doubled until agreement, with a cap and a diagnostic (2.6) |
| 5.5-F21 | Revision 0.2 set 10⁻⁹ rad for every angle, which a golden-section search for the angle of a largest value cannot meet, and gave no rule when the largest is reached at several angles | Corrected in 2.5 and 5.1 |
| 5.5-F22 | Revision 0.2's refresher said the inertia force is largest at the two ends of the stroke. On the preset (n = 3.5) the size toward the shaft is greater a little before the inner end than at it (229.5 N at 150° against 228.6 N at 180°, d09:L28, L30) | Corrected in 3.1: "largest at the outer end" |
| 5.5-F23 | Revision 0.2 said the short form misses by more than 5 % of P for a rod shorter than about 2.2 cranks; the ratio is 2.272 (d09x:L13) | Corrected in 2.6 |
| 5.5-F24 | The label of the slip at d09:L533 says "3600 N" for P × n = 3619 N (d09x:L18). The check itself uses the computed value; the output is left byte-identical | 3.5 and the manuscript use 3620 N. Corrected in revision 0.4: the label now says 3620 N; it is the one existing output line that changed |
| 5.5-F25 | The fixture generator scaled the tie band of 2.5 by N × P, not P, so F30 gave 0° for the angle of the largest exact force; it is first reached at 30° (0.3915176935 N against 0.3915133779 N at 0°, a difference above 10⁻⁹ P) | Corrected in revision 0.4: the generator uses the reference script's own search; angles within its noise of a multiple of 15° are written as that multiple |
| 5.5-F26 | The objective "compare an engine before and after its cranks are rearranged" (1.2, LO3) was assessed (P105) but neither taught nor practised | Corrected in revision 0.4: C6 compares two arrangements of the preset cylinders, and P007 gained part (b) |
| 5.5-F27 | Audit of the Phase B drafts (revision 0.4): answers of P006 printed without the signs that marking requires; "the force left" used where only the once-a-turn part is meant; answer fields, sign instructions and choices missing in the practice problems; words and symbols not defined; displayed working that did not reproduce; fixture values cited to rounded lines and without units | Corrected in the manuscript, 3.4 to 3.6, 5.1 and the fixtures |

Findings of writing the draft model (revision 0.5):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F28 | 2.2 and 2.6 accept any l > r, but D01, whose force D09 consumes, refuses a rod longer than the crank by 1 × 10⁻⁹ m or less | D09 takes D01's clearance, with its own code and sentence (2.2, 2.6) |
| 5.5-F29 | (5) and `exactOrderAmplitudes` multiplied by the signed H_k, which would give a negative amplitude at order 4 | The amplitude is \|H_k\| times the phasor size (2.4, 2.5), as F19's 15.899 N already is |
| 5.5-F30 | 2.6 put non-convergence of the harmonics at "about a part in 10⁹", a rod that D01 refuses. With D01's force the doubling already fails near n − 1 = 1 × 10⁻⁶ (it converges at 3 × 10⁻⁶), from rounding in the pose against a test of 1 × 10⁻¹² of P | Wording of 2.1 and 2.6 corrected; method, tolerance and cap unchanged. Seen on a rod no case or experiment uses |
| 5.5-F31 | 2.5 gave no rule for when a largest value is zero and so has no angle, none for the tie band of a couple (stated as a part of a force), and none for the share of P when P = 0 | Stated after the table of 2.5 |
| 5.5-F32 | No code was given for a snapshot of another model or a non-empty solver configuration (2.2 says `unsupported`), and 2.2 did not say what a supplied z does with one cylinder | `d09.unsupported-snapshot` added to 2.6 (as D07); a supplied z with one cylinder is `d09.not-valid` |
| 5.5-F33 | 5.2 said the six-cylinder exact force is 6 H_6 "to rounding"; the 12th and higher parts are larger than rounding | Property restated in 5.2; fixture F8 already holds both numbers |
| 5.5-F34 | 3.4 and the manuscript give a value field for P008 only to an amplitude that is not zero, which on a form with fixed fields would show which one that is | Provisional (revision 0.6): each of the four amplitudes has its zero / not zero choice and a value field, with 0 typed for a zero one; the prompt says so |
| 5.5-F35 | 4 asks for a second panel with the arrows times z and gives it no scale | Provisional: "10 units = 100 mm", beside "10 units = 1 cylinder" for the unit arrows |
| 5.5-F36 | 3.2 gives no prediction prompt for C3 and C7, and the written Concepts have one quick check each | Provisional: C3 asks what to use for the exact force, C7 whether burning the fuel adds to the shake; the options and replies of all seven checks and the three recall answers are new draft wording |
| 5.5-F37 | 4 says a case opened from a solved problem prints its own fixed scale, without a rule for it | Provisional: the next step of 50 N above the largest exact force on the plot, the faint curve with no counterweight included; never below 450 N |
| 5.5-F38 | 2.5 gives forces 3 significant figures; the manuscript prints the force left when the first two orders cancel with 2 (0.14 N, 0.29 N) | Provisional: that one force is printed with 2 figures when it is below 1 N; whole numbers print without decimals (32 N·m) |
| 5.5-F39 | 3.6 lets P101's sum accept the exact force too; the shared answer field has one tolerance for both values | The exact value is accepted within atol plus 0.5 % of the sum rather than of itself; the two differ by less than 0.001 N of allowance |

Findings of the audit repair (revision 0.7):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F40 | Several marked answers and stated results were worked out in the text files or the view (the best share, the gap of the short form, the short form left along the stroke, two "which does the change remove" choices) | Moved to the model (`bestShare`, `shortFormMiss`, `alongShort` in 2.5) or read from its balance flags. A balanced amplitude is asked for and printed as a plain 0 |
| 5.5-F41 | The rows of the cosine and sine table (cos kα, sin kα, z cos kα, z sin kα) are formed in `view.ts` from each crank angle and arm, and the factors printed inside a line of working (a cosine, a length in metres, 1 − c) in `content.ts`; the sums, sizes and balance states are the model's | Provisional; the tests compare the printed figures with the reference |
| 5.5-F42 | Replies to wrong answers stated values or choices that are marked (P005, the four zero choices of P008, P102, P105, P106, the "which does the change remove" replies) | Reworded to stop before the value; the rows of 3.5 and the manuscript say the same |
| 5.5-F43 | Working lines of P001, P003, P006 and P101 did not repeat from the figures they printed | ω or S printed with one or two more figures; the content test now asks for the result to the printed places |
| 5.5-F44 | The shared Overview prints an opening guess; the manuscript has a guess only in activity 1 (D09-A001) | Provisional: kept on the Overview, with the note that the first activity tests it |
| 5.5-F45 | 3.3 and 4 name a cursor dragged on the plot | Provisional: a crank-angle slider under the stage (1°, with Shift 10°), typed entry and step buttons under More |
| 5.5-F46 | The shared problem card offers one hint, for practice only | Provisional: hints stand in the figure place of practice and question cards, one at a time, from the topic's own control |
| 5.5-F47 | The manuscript gives some values of Concepts 2 to 5 as tables; the shared concept block takes sentences | **Built (revision 0.9).** The four tables are on the topic's own Concepts page (`Concepts.tsx`), with every value and crank angle taken from the model; a table wider than the screen scrolls on its own |
| 5.5-F48 | The screen words some prompts more fully than the manuscript (the signs asked for in practice 1, the share as a decimal, the sizes in question 5) | Provisional: kept, for review with the manuscript |
| 5.5-F49 | 3.2 asks for the words and symbols first and each prompt before the text that answers it; the shared reading page prints the key statement and figure, then the quick check, and the symbols at the end | **Built (revision 0.9).** Concepts is the topic's own page (`Concepts.tsx`), in the shared classes, with the shared quick check: the words and symbols stand first, and each of the five prompts of 3.2 stands before the key statement and figure, marked "Predict first" (the first after the paragraph that says what it is about). The third and seventh ideas have no prompt, so their question stays a quick check after the figure. The other sections still use the shared pages. Concept 1's prompt stands where the manuscript has it. Concept 5's stands at the start of its block, as 3.2 says, so it asks which arrows close before once-a-turn and twice-a-turn arrows are described; the manuscript has it at the end of the block. The two disagree, and the choice waits for the owner |
| 5.5-F50 | 3.8 asks for the next topic linked by title; the shared Recap has no place for it | Provisional: a sentence at the end of "Limits of this model", without a link |
| 5.5-F51 | The learner-worded outcomes were read only by tests; the shared Overview lists the manifest objectives | The unused list is deleted |
| 5.5-F52 | 3.5 asks for one question at a time with a navigator; the shared Assessment shows all six on one page | Provisional: not built |
| 5.5-F53 | 4 and 4.1 ask for a saved observation in the notebook, and the JSON backup, CSV tables, print record and import | Provisional: not built |
| 5.5-F54 | The lab link of practice 3 appears when the card's result begins "Right." or its solution is shown, read from the page because the shared card gives its figure no news of the answer | Kept; a screen test fails if the shared wording changes |
| 5.5-F55 | What answers an activity's guess could be read before it: the sizes of the two parts under More (activity 1), the four-share table (activity 2) | They appear after a guess, or after the action: a run or a moved cursor in activity 1, a share above 0 in activity 2. The guess stands above the stage. Activity 3 needs nothing: the four-cylinder result shows only once it is chosen |
| 5.5-F56 | Unicode has no subscript c, so m_c and r_c are written with an underscore | A limit of the shared pages, for the owner's list |
| 5.5-F57 | 2.2, 2.7 and 4.1 gave the solver configuration as `{}` while the run adapter records a method, a zero rule, two harmonic settings and four model versions, so the model's own `solve` refused a run the adapter recorded (ruling R35) | The settings are ones the calculation uses, so they stay: the model accepts exactly what the adapter records and refuses the empty record, any other key and any other value; 2.2, 2.7 and 4.1 say so. The K06 model exports no version, so D09 writes "0.1.0" for it and a test holds it to the manifest |
| 5.5-F58 | **Repaired (revisions 0.9 and 0.10).** A case opened from a solved problem (3.4) counted the activity's guess as answered, so on entry it showed what the guess is about: for worked problem 1 the force left with its share, the plot and the tables under More; for practice problem 3 its arrow diagram, amplitudes and sentences. Until revision 0.10 worked problem 1 still drew and said its largest force along the stroke, 332 N, on entry | It opens before the action: no force is drawn on the frame or said, in words or in the drawing's text alternative. A run or a turned crank shows them, and for worked problem 1 any choice of share, 0 included. What the case is given stays on view. With reduced motion such a case keeps a Run button. The case of practice 3 has no engine to choose, so it asks only to run its engine |
| 5.5-F59 | **Repaired (revision 0.9).** Labels of drawings left their drawing (the words under the two-headed arrow of the Overview, a cylinder's name in the two-cylinder drawing of Concepts; both in Firefox at 320 px) or lay on each other (the cylinder numbers of the arrow diagrams, where arrows double back; in all three browsers, most in Firefox) | The words end at the arrow's tip and the drawing makes room below them; a cylinder's name stands over or under its own dot; each number takes the first place beside its arrow that is inside the drawing, free of the other numbers and of "closed", and off the other arrows where one is |
| 5.5-F60 | The lab link of practice 3 waits for a right answer or the shown solution (3.4); a typed address `?case=P007` opens the case without either. Nothing of the answers shows there until the engine is run | Left as it is, for the owner |
| 5.5-F61 | `Concepts.tsx` copies about 25 lines of the shared reading page (its quick check with another tag, its table, its print hook) | Left as it is: removing the copy needs a change in the shared page, which is the owner’s to decide |

Requests from other specifications (revision 0.3): every hit for D09 in the sibling specifications and chapter plans, as read on 24 December 2026.

| Source file and section | Request | Adopted or not | Reason / where |
|---|---|---|---|
| `topics/D01-slider-crank-forces-torque/SSOT.md` 1.1, 1.3, 2.7, 5.5-F13, F28 (read again for revision 0.4 at revision 0.3, `claude/phase-b-engine` `36ac4c0`); `chapters/CH06-dynamics/MASTER_PLAN.md` E2 and section 9 | D09 consumes D01's inertia force F_I = −m_R a and does not restate it | Yes (since 0.2) | 1.1, 2.4, 2.7; 5.5-F14, F16. D01 0.3 offers F_I alone (`d01InertiaForceAt`) |
| `topics/D02-turning-moment-energy/SSOT.md` revision 0.3 (`claude/phase-b-engine` `36ac4c0`) | None: D09 appears only in its change log, in the list of files searched | Nothing to adopt | D09 takes nothing from D02 |
| `MASTER_PLAN.md`, the owner table (short forms of v and a: "D09 later") | D09 uses K06's short form, labelled approximate | Yes (since 0.2) | 2.4 (1), 2.5 |
| `MASTER_PLAN.md` E16 | The crank-phase idea of D04 reappears for forces and D09 owns that use | Yes | 2.7 item 3 |
| `topics/D04-multi-cylinder-torque/SSOT.md` 1.2 (exclusions) | Balance of the reciprocating masses and the choice of crank arrangement for balance belong to a later balancing topic | Yes, for reciprocating masses in line | 1.2, 2.7; firing order stays with D04 (1.2 excluded) |
| `topics/D07-rotating-mass-balance-one-plane/SSOT.md` 1.3, 2.7 and its consumer table | D09 takes item 1, the arrow sum, with unit weights; its own count, convention and zero rule | Yes | 2.3, 2.7 |
| `topics/D08-rotating-mass-balance-two-planes/SSOT.md` 1.1, 1.3, 2.7 (revision 0.3) | Offer of the arm-weighted couple sum to D09 | Yes, as a candidate edge | 1.1, 2.7, 4.1, 5.5-F8, 7 |
| `topics/D08-...` 3.8 and manuscript recap | D09 follows as the next topic | Yes (no change) | The queue of 6 |
| `topics/D10-dynamic-link-forces/SSOT.md` 1.3, 2.7 | D10 does not own engine shaking forces (D09) | Yes (no change) | 2.7; no D10 edge |
| `topics/D10-...` 5.5-F15 | The plan's convention heading names D09 and D10 | Yes for D09 (no change) | 2.1 uses `D-xy-ccw-v1`; the rest is D10's |
| `topics/V04-vibration-isolation/SSOT.md` 1.2, 1.3, 2.6, 5.5-F5 | The out-of-balance force F0 = m_u e ω² belongs to the balancing topics D07 to D09 | No ownership taken by D09 | That force is a rotating one (D07 2.7 item 3); D09 owns the reciprocating shaking force. No edge (CX-12) |
| `topics/V01` to `V03` SSOTs, section 6 and VD-9; `MASTER_PLAN_V01-V05.md` | V01 follows D09 in the queue | Yes (no change) | 3.8 next topic |
| `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` YC3, YP4, YE3, YE4, 6.3 | The chapter plan's content for D09 | Yes, with the differences listed above (5.5-F1 to F13 and F8) | Sections 2 to 4 |

## 6. Implementation and readiness

Phase B drafted on the owner's instruction of 24 December 2026 ("resume the task and finish fully"), given when the owner had been told that Phase B waited on their acceptance of the specifications. It is recorded as the go-ahead for Phase B only: it is not an item-by-item scope review, a source check or a faculty approval, and source intake T0 and every gate below stay BLOCKED.

Later T2 files, only after scope approval, D01's, D07's and D08's approval and the master Q3/Q4 queue (D09 follows D08; YD-12): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts`, `model.ts` (section 2, consuming D01's E2 and K06's short form through their approved APIs), `Lab.tsx`, original assets D09-FIG1 to D09-FIG6, `tests/reference.json` cut from the two reference outputs, model, content, sentence and browser tests. Shared parts likely needed (plan section 5, none built, none approved): the angle-axis curve plot proposed for D02, the phasor and polygon diagram, and the D01 rig drawing. No dependency is added. Revision 0.5 (runtime wave 1, preview only): `model.ts`, `tests/model.test.ts`, a draft `topic.ts` and an empty `Lab.tsx` exist as unreviewed drafts; the topic is in no build. The model imports D01 (`d01InertiaForceAt`), K06 (`shortFormulaAccel`), D07 (`sumArrows`, `isZeroOnScale`) and D08 (`sumCouple`). Revision 0.6 added `run.ts`, `view.ts` (drawing geometry and curves as data), `content.ts`, `lesson.ts` and their tests as drafts. Runtime wave 2 added the screens (`Lab.tsx`, `TryBalance.tsx`, `Figures.tsx`, `Rig.tsx`, `Hints.tsx`), screen tests (`tests/rig.test.tsx`) and browser specs (`tests/e2e/`). The six sections are built for preview builds that admit the topic; the topic is on no review list, so every ordinary build shows the placeholder. `draft/content.md` and `draft/fixtures.json` stay drafts. Revision 0.9 added the topic's own Concepts page (`Concepts.tsx`). What is specified and not built is in 5.5-F45, F50, F52 and F53.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file and the manuscript are drafts, unreviewed; D01, D07 and D08, which D09 consumes, are also unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation (FY-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, FY-1); FY-4, FY-5, FY-14; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The draft model is tested against the 43 fixtures and the properties of 5.2, and the draft written sections, view sentences and screens against the fixtures and the manuscript; this is not a gate pass: nothing is independently reviewed |
| Integrated browser/UX/accessibility | BLOCKED | Local runs only, in a preview build with temporary admission (revisions 0.9 and 0.10: the topic's specs in Chromium, Firefox and WebKit; the accessibility sweep and the identifier sweep in Chromium). No qualification run, no human accessibility review |
| Performance/security/export | BLOCKED | Not executed; no export is built (5.5-F53) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of its upstream topics, of the chapter plan or of its decisions YD-1 to YD-13 |

Record: revision 0.2 was written at baseline `a722512` (branch `claude/content-d08`) on branch `claude/content-d09`; revisions 0.3 and 0.4 on branch `claude/phase-b-balancing`, cut from `integration/wave1-2026-12-22` at `eed47aa`; master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D09.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions YD-1 to YD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| YD-1 Chapter placement | One folder `chapters/CH06-dynamics/`; split at consolidation | Header, 1.1, 5.5 cite the plan by that path; no chapter number shown | Change the path in the header, 1.1 and 5.5 |
| YD-2 D01 edge | Add D01 as a prerequisite; D09 consumes D01's inertia force | 1.1, 2.4, 2.7, 4.1 `consumed`, 6 | Remove the D01 row of 2.7 and form −m_R a from K06's acceleration inside D09 (the plan's interim), recording that E2 is then restated (master P2) |
| YD-6 Plant visit | None now | 3.3, 4, 6 | Add a station section to 3 and 4 and a second surface policy |
| YD-7 Structure | One mode, optional unmarked guess, at most three activities, five controls, the YN5 exception of one figure (as amended by 5.5-F1) | 3.3, 4 Layout | Rewrite 3.3 for Guided and Explore modes and add an Explore panel to 4 |
| YD-10 Scope | In-line engines only; V and radial engines, direct and reverse cranks and hammer blow out | 1.2 Excluded, 2.2 (cylinders parallel, counterweight on one cylinder), 3.8 Limitations | Add the direct and reverse crank method to 2.4 and a Concepts block, V-engine inputs to 2.2, and cases to 3.4 |
| YD-11 Label prefixes | Y-prefixed plan labels kept until consolidation | Every YC, YS, YQ, YP, YX, YM, YE, HY, FY, CY reference | Rename at consolidation |
| YD-12 Queue | Master Q3's place of D09 (after D08) | 6 | None needed here |

YD-4 (g) is not used: no weight enters this model (2.2). YD-3, YD-5, YD-8, YD-9 and YD-13 concern D10 to D12 and are not used. Plan rules applied as working proposals (they need the family chapter SSOT, YB-2): YC3 (with the signed counterweight of 5.5-F6), YC7, YS1, YS2, YS5, YQ6, YQ7, YP1, YP2, YP4, YX1, YM3, YN1, YN4, YN5 (as amended); and CY-14 (learner tolerance 0.5 %, pending FY-5), used in 3.6. The specifications of D01 (revision 0.3, read from `claude/phase-b-engine` at `36ac4c0`), D07 and D08 (revision 0.4), all unreviewed, are relied on for the consumed rules of 2.7 and the patterns cited as "as D01", "as D07" and "as D08"; if they change in review, those references change with them. Proposals of this file that await faculty: the domain bounds (2.2), the counterweight on one cylinder only (2.2), the zero rules (2.3), the 5 % short-form diagnostic (2.6), the display rates (2.8), the marking tolerances (3.6), no learner-built polygon (3.7), the assessment items and wording (3.5), and the new cases P002, P004, P006, P008.

Decision of this file, not one of the plan's YD (revision 0.3): the candidate edge D08 → D09 for the arm-weighted couple sum (5.5-F8; master P2). To reverse it, remove the D08 row of 2.7 and the edge in 1.1 and keep Σ z e^{ikα} as part of YE4, recording that D08's sum is then restated.

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.3, with the D01, K06, M04, D07 and D08 specifications, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (primary and secondary force and couple, crank phases, partial balancing, the transverse force of a rotating correction, the comparison with K06's exact form, residual harmonics before and after correction as the unseen task, prerequisites M04, K06, D07, 2d-only) and its hand-check as fixture D09-F0, executed and correct for the short form, with the exact second harmonic 2.5402504 N recorded beside it. New: the D01 edge (YD-2); three objectives with mapping; signed derivation with the exact harmonics, the counterweight residual and the engine phasors; input, output and state tables including no reciprocating mass, rest and the balanced-order states; zero rules; ownership and consumption statement; six-section design; three activities with task contracts; eight worked and practice cases (four new) with stepwise solutions; six assessment items with answer rules, tolerances, hints and feedback; export contract; 43 fixtures; findings; working decisions. Added `reference/d09_reference.py` and its output. No owner decision was taken; YD-1 to YD-13 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026 ("resume the task and finish fully"; not a scope review, source check or faculty approval; T0 and every gate stay BLOCKED). **Added:** `draft/content.md` (D09-content-0.1), `draft/fixtures.json` (D09-F0 to F42), `reference/d09_extra.py` with its output, `reference/make_fixtures.py`, `reference/check_content.py`. **Changed:** `d09_reference.py` applies the tie rule of 2.5 and its output was regenerated (four angles, 5.2). **Adopted** from the sibling specifications (5.5, "Requests from other specifications"): D08's arm-weighted couple sum as a candidate edge; D07 revision 0.3's wording of the owned arrow sum; D01, K06 and D04 items already in place. **Not adopted:** ownership of the rotating out-of-balance force that V04 names (it is D07's). **Corrected:** the exact-harmonic method near n = 1 (grid doubling, diagnostic); the angle tolerance of largest values and the tie rule; "largest at the two ends" (3.1); 2.2 cranks to 2.3 (2.6); the zero-rule symbol N (2.3); FIG6's "forces cancel" to the once-a-turn forces; the A001 cursor sentence gives directions in words; a fixed scale for lab-linked cases; upstream revision numbers. No owner decision was taken; YD-1 to YD-13 remain open.

**Revision 0.4 (24 December 2026), audit repair:** corrections after an independent audit of the Phase B drafts; not a review or an approval, T0 and every gate stay BLOCKED. **Manuscript** (`D09-content-0.2`): a words-and-symbols block; introductions inside blocks; prediction prompts before their answers; the twice-a-turn wave described by its direction; "once-a-turn" wherever only that part is meant; signs asked for and printed in P006 and P005; answer fields and choices for the practice problems; P005's short and exact fields marked at rtol 0.001; comparison of two crank arrangements in C6 and P007 (b); working values to five figures with a note on the last figure; text alternatives for the worked diagrams and FIG4; the slip giving 474 N·m. **Fixtures:** F30 angle corrected to π/6 (5.5-F25); F33 holds both arrangements; F41 covers the practice problems; units for every expected key; angles compared modulo 2π; every expected number cited to a full-precision line. **Reference:** sections 12 to 14 appended to `d09_reference_output.txt`; one existing line changed (the label of the P101 slip, 3600 to 3620 N; 5.5-F24). **Upstream:** D01 cited at revision 0.3 (`d01InertiaForceAt`), D07 and D08 at revision 0.4; what D09 takes from them is unchanged. No model equation, input domain or assumption changed.

**Revision 0.5 (24 December 2026), draft model:** `model.ts`, `tests/model.test.ts`, `topic.ts` and `Lab.tsx` added as unreviewed drafts for preview-only builds, on the owner's instruction of 24 December 2026 to start the runtime implementation. 2.1, 2.2, 2.4, 2.5, 2.6, 5.2 and 6 state D01's rod clearance, the size of an exact order amplitude, the rules for angles without a value and for couple ties, the unsupported snapshot and the six-cylinder property (5.5-F28 to F33). No equation, fixture value or answer changed; `draft/fixtures.json` is regenerated by `reference/make_fixtures.py` with only its revision field changed. T0 and every gate stay BLOCKED; no approval or PASS is claimed.

**Revision 0.6 (24 December 2026), draft run adapter, view and written sections:** `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests added as unreviewed drafts; `model.ts` gained `exactFormulaParts` (2.7) with its fixture test; `d09_extra.py` gained section 5 and `make_fixtures.py` the `written` block (5.2). Provisional choices 5.5-F34 to F39. No equation, input domain, fixture value, answer or manuscript word changed. Not a review or an approval; T0 and every gate stay BLOCKED.

**Revision 0.7 (28 December 2026), audit repair of the runtime draft:** 2.5 gains `bestShare`, `shortFormMiss` and `alongShort`; marked answers and stated results come from the model; balanced amplitudes are asked for and printed as 0; replies no longer state marked values; what answers a guess waits for the guess or the action; findings 5.5-F40 to F56; manuscript `D09-content-0.3` (the same replies, four lines of working with more figures, "Practice 1"). No equation, input domain, fixture value or answer changed. Not a review or an approval; T0 and every gate stay BLOCKED.

**Revision 0.8 (28 December 2026):** a recorded run is accepted by its own model (5.5-F57). No equation, input domain, fixture value or answer changed; T0 and every gate stay BLOCKED.

**Revision 0.9 (30 December 2026):** screen changes only. Concepts is the topic's own page, with the words and symbols first, each prediction prompt before the text that answers it, and the four tables of the manuscript (5.5-F47, F49). A solved problem's case opens before the action (5.5-F58). Labels of the drawings no longer leave their drawing or lie on each other (5.5-F59). The cranks named in the third guess and in the text of the four-cylinder figure now come from the engine's data. Model, fixtures, manuscript, equations, input domain, tolerances and answers are unchanged. Not a review or an approval; T0 and every gate stay BLOCKED.

**Revision 0.10 (30 December 2026):** repairs after the independent audit of revision 0.9. The case of worked problem 1 opens with no force drawn or said, and any choice of share shows it (5.5-F58). Its lab says which force along the stroke is the whole one and which the once-a-turn part. Forces from 1000 N are printed to the newton, so practice 3's case reads 5996 N as its card does. The test of the Concepts tables holds the "closed" cells and the short-form table to the reference, and the test of the cylinder numbers lays them out as the drawing does. Model, fixtures, manuscript, equations, input domain, tolerances and answers are unchanged. Not a review or an approval; T0 and every gate stay BLOCKED.
